"""Validation and body construction for compose, draft, reply, and forward."""

from __future__ import annotations

import re
from typing import Any

from .attachments import MAX_ATTACHMENT_COUNT
from .errors import MailboxError

_EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")
_ANGLE_EMAIL_RE = re.compile(r"<([^<>@\s]+@[^<>@\s]+)>")
_IDEMPOTENCY_RE = re.compile(r"^[A-Za-z0-9._:-]{8,128}$")


_ATTACHMENT_COPY_KEYS = ("messageId", "attachmentId")
_MAX_ATTACHMENT_COPIES = 50

_ATTACHMENT_REF_KEYS = (
    "attachmentName",
    "attachmentPath",
    "attachmentSize",
    "fileId",
    "storeName",
)


def _normalize_attachment_refs(raw: object) -> list[dict[str, Any]]:
    """Validate uploaded-attachment references passed through compose."""
    if raw is None or raw == "":
        return []
    if not isinstance(raw, list):
        raise MailboxError(
            "invalid_attachments",
            "attachments must be a list of uploaded attachment references.",
            status_code=400,
        )
    if len(raw) > MAX_ATTACHMENT_COUNT:
        raise MailboxError(
            "too_many_attachments",
            f"A message can include at most {MAX_ATTACHMENT_COUNT} attachments.",
            status_code=400,
        )
    refs: list[dict[str, Any]] = []
    for item in raw:
        if not isinstance(item, dict):
            raise MailboxError(
                "invalid_attachments",
                "Each attachment reference must be an object.",
                status_code=400,
            )
        ref: dict[str, Any] = {}
        for key in _ATTACHMENT_REF_KEYS:
            value = item.get(key)
            if value is None:
                continue
            if key == "attachmentSize":
                try:
                    size = int(value)
                except (TypeError, ValueError):
                    raise MailboxError(
                        "invalid_attachments",
                        "attachmentSize must be an integer.",
                        status_code=400,
                    ) from None
                if size < 0:
                    raise MailboxError(
                        "invalid_attachments",
                        "attachmentSize cannot be negative.",
                        status_code=400,
                    )
                ref[key] = size
            else:
                text = str(value).strip()
                if text:
                    ref[key] = text[:500]
        if not ref:
            raise MailboxError(
                "invalid_attachments",
                "An attachment reference is missing its upload fields.",
                status_code=400,
            )
        refs.append(ref)
    return refs


def _normalize_attachments_copy(raw: object) -> list[dict[str, str]]:
    if raw is None or raw == "":
        return []
    if not isinstance(raw, list):
        raise MailboxError(
            "invalid_attachments",
            "attachmentsCopy must be a list of draft attachment references.",
            status_code=400,
        )
    if len(raw) > _MAX_ATTACHMENT_COPIES:
        raise MailboxError(
            "too_many_attachments",
            f"A message can include at most {_MAX_ATTACHMENT_COPIES} copied attachments.",
            status_code=400,
        )
    refs: list[dict[str, str]] = []
    for item in raw:
        if not isinstance(item, dict):
            raise MailboxError(
                "invalid_attachments",
                "Each copied attachment reference must be an object.",
                status_code=400,
            )
        message_id = str(item.get("messageId") or "").strip()
        attachment_id = str(item.get("attachmentId") or "").strip()
        if not message_id or not attachment_id:
            raise MailboxError(
                "invalid_attachments",
                "Copied attachments need messageId and attachmentId.",
                status_code=400,
            )
        refs.append({"messageId": message_id, "attachmentId": attachment_id})
    return refs


def _extract_email(raw: object) -> str:
    text = str(raw or "").strip()
    if not text:
        return ""
    match = _ANGLE_EMAIL_RE.search(text)
    return match.group(1).strip() if match else text


def parse_address_list(value: object) -> list[str]:
    if isinstance(value, list):
        items = [str(item) for item in value]
    else:
        items = re.split(r"[,;]", str(value or ""))
    addresses: list[str] = []
    seen: set[str] = set()
    for item in items:
        address = _extract_email(item)
        if not address:
            continue
        if not _EMAIL_RE.match(address):
            raise MailboxError(
                "invalid_recipient",
                f"Invalid email address: {item.strip()[:80]}",
                status_code=400,
            )
        lowered = address.lower()
        if lowered not in seen:
            seen.add(lowered)
            addresses.append(address)
    return addresses


def validate_idempotency_key(value: object) -> str:
    key = str(value or "").strip()
    if not key:
        raise MailboxError(
            "missing_idempotency_key",
            "An idempotency key is required for send operations.",
            status_code=400,
        )
    if not _IDEMPOTENCY_RE.match(key):
        raise MailboxError(
            "invalid_idempotency_key",
            "idempotencyKey must be 8-128 characters of letters, digits, . _ : -.",
            status_code=400,
        )
    return key


def validate_compose_payload(payload: dict[str, Any], *, mode: str) -> dict[str, Any]:
    if not isinstance(payload, dict):
        raise MailboxError("invalid_request", "Compose body must be an object.", status_code=400)

    from_raw = str(payload.get("fromAddress") or "").strip()
    from_address = _extract_email(from_raw)
    if from_address and not _EMAIL_RE.match(from_address):
        raise MailboxError(
            "invalid_from_address",
            "The sender address is not a valid email address.",
            status_code=400,
        )

    to = parse_address_list(payload.get("toAddress"))
    cc = parse_address_list(payload.get("ccAddress"))
    bcc = parse_address_list(payload.get("bccAddress"))

    subject = str(payload.get("subject") or "").strip()
    content = str(payload.get("content") or "")
    content_type = str(payload.get("contentType") or "plaintext").strip().lower()
    if content_type not in {"plaintext", "html"}:
        raise MailboxError(
            "invalid_content_type",
            "contentType must be 'plaintext' or 'html'.",
            status_code=400,
        )
    include_signature = bool(payload.get("includeSignature", False))
    include_original = bool(payload.get("includeOriginalContent", True))
    draft_id = str(payload.get("draftId") or "").strip()
    attachments = _normalize_attachment_refs(payload.get("attachments"))
    attachments_copy = _normalize_attachments_copy(payload.get("attachmentsCopy"))

    if mode == "send":
        if not from_address:
            raise MailboxError(
                "missing_from_address",
                "A sender address is required to send.",
                status_code=400,
            )
        if not (to or cc or bcc):
            raise MailboxError(
                "missing_recipient",
                "At least one recipient is required.",
                status_code=400,
            )
        if not subject:
            raise MailboxError(
                "missing_subject",
                "A subject is required to send.",
                status_code=400,
            )
        if not content.strip():
            raise MailboxError(
                "empty_content",
                "The message body cannot be empty.",
                status_code=400,
            )
    elif mode == "reply":
        if not content.strip():
            raise MailboxError(
                "empty_content",
                "The reply body cannot be empty.",
                status_code=400,
            )
    elif mode == "forward":
        if not (to or cc or bcc):
            raise MailboxError(
                "missing_recipient",
                "At least one recipient is required to forward.",
                status_code=400,
            )
    elif mode != "draft":
        raise MailboxError("invalid_compose_mode", "Unsupported compose mode.", status_code=400)

    return {
        "fromAddress": from_address,
        "to": to,
        "cc": cc,
        "bcc": bcc,
        "subject": subject,
        "content": content,
        "contentType": content_type,
        "includeSignature": include_signature,
        "includeOriginalContent": include_original,
        "draftId": draft_id,
        "attachments": attachments,
        "attachmentsCopy": attachments_copy,
    }


def build_compose_body(
    validated: dict[str, Any],
    *,
    include_original: bool = False,
    include_draft_id: bool = False,
    idempotency_key: str | None = None,
) -> dict[str, Any]:
    body: dict[str, Any] = {}
    if validated["fromAddress"]:
        body["fromAddress"] = validated["fromAddress"]
    if validated["to"]:
        body["toAddress"] = ", ".join(validated["to"])
    if validated["cc"]:
        body["ccAddress"] = ", ".join(validated["cc"])
    if validated["bcc"]:
        body["bccAddress"] = ", ".join(validated["bcc"])
    if validated["subject"]:
        body["subject"] = validated["subject"]
    body["content"] = validated["content"]
    body["contentType"] = validated["contentType"]
    body["includeSignature"] = validated["includeSignature"]
    if include_original:
        body["includeOriginalContent"] = validated["includeOriginalContent"]
    if validated.get("attachments"):
        body["attachments"] = list(validated["attachments"])
    if validated.get("attachmentsCopy"):
        body["attachmentsCopy"] = list(validated["attachmentsCopy"])
    if include_draft_id and validated["draftId"]:
        body["draftId"] = validated["draftId"]
    if idempotency_key:
        body["applicationMessageId"] = idempotency_key
    return body
