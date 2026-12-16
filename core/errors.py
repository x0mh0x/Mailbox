"""Stable error types for the Mailbox plugin."""

from __future__ import annotations

import re

_URL_RE = re.compile(r"https?://\S+", re.IGNORECASE)
_BEARER_RE = re.compile(r"(Bearer|Basic|Token)\s+\S+", re.IGNORECASE)
_LONG_TOKEN_RE = re.compile(r"\b[A-Za-z0-9._~-]{40,}\b")


class MailboxError(Exception):
    """An error safe to return to the desktop UI and agent tools."""

    def __init__(self, code: str, message: str, *, status_code: int = 502) -> None:
        super().__init__(message)
        self.code = code
        self.message = message
        self.status_code = status_code

    def to_dict(self) -> dict[str, str]:
        return {"code": self.code, "message": self.message}


def sanitize_error_text(text: object) -> str:
    raw = str(text or "").strip()
    raw = _URL_RE.sub("[link]", raw)
    raw = _BEARER_RE.sub(r"\1 [redacted]", raw)
    raw = _LONG_TOKEN_RE.sub("[redacted]", raw)
    raw = re.sub(r"\s+", " ", raw)
    return raw[:300] or "Unknown error"


def map_mcp_error(raw_error: object) -> MailboxError:
    text = sanitize_error_text(raw_error)
    lower = text.lower()
    if "not connected" in lower or "unavailable" in lower or "connection" in lower:
        return MailboxError(
            "mcp_unavailable",
            "Zoho Mail MCP is not connected. Reconnect zoho-mail in Hermes MCP settings and try again.",
            status_code=503,
        )
    if "invalid_oauthscope" in lower or "authfail" in lower:
        return MailboxError(
            "oauth_scope_missing",
            "Zoho Mail permissions are missing for this action. Enable the required Zoho Mail tool(s) in the Zoho MCP console, then re-authorize zoho-mail.",
            status_code=403,
        )
    if (
        "reauth" in lower
        or "oauth" in lower
        or "unauthorized" in lower
        or "401" in lower
        or "needs sign-in" in lower
    ):
        return MailboxError(
            "reauth_required",
            "Zoho Mail needs to be reconnected. Open Hermes MCP settings and re-authorize zoho-mail.",
            status_code=401,
        )
    if "permission" in lower or "not allowed" in lower or "not authorized" in lower:
        return MailboxError(
            "mcp_not_allowed",
            "Mailbox is not allowed to call the zoho-mail MCP server.",
            status_code=403,
        )
    if "timed out" in lower or "timeout" in lower:
        return MailboxError(
            "timeout",
            "Zoho Mail did not respond in time. Try again.",
            status_code=504,
        )
    return MailboxError("mcp_error", text, status_code=502)
