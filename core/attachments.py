"""Attachment safety rules for outgoing uploads and incoming downloads.

Outgoing: local files chosen through the desktop picker are validated before
they are base64-encoded and sent to ``ZohoMail_upload_mail_attachment``.

Incoming: attachment bytes are decoded from Zoho and written only to a path
chosen by the user through the native save dialog.
"""

from __future__ import annotations

import base64
import binascii
import re
from pathlib import Path, PurePosixPath, PureWindowsPath
from typing import Any

from .errors import MailboxError

MAX_ATTACHMENT_BYTES = 10 * 1024 * 1024
MAX_ATTACHMENT_COUNT = 10
MAX_ATTACHMENT_NAME_CHARS = 255

# Executable, script, and shortcut types are never allowed outbound.
BLOCKED_EXTENSIONS = frozenset(
    {
        ".ade",
        ".adp",
        ".app",
        ".application",
        ".bash",
        ".bat",
        ".cjs",
        ".cmd",
        ".com",
        ".command",
        ".cpl",
        ".dll",
        ".exe",
        ".fish",
        ".gadget",
        ".hta",
        ".ins",
        ".isp",
        ".jar",
        ".js",
        ".jse",
        ".json5",
        ".jsx",
        ".lnk",
        ".mjs",
        ".msi",
        ".msp",
        ".mst",
        ".pcd",
        ".pif",
        ".pl",
        ".php",
        ".prf",
        ".ps1",
        ".psd1",
        ".psm1",
        ".py",
        ".pyw",
        ".rb",
        ".reg",
        ".scf",
        ".scr",
        ".sh",
        ".sys",
        ".url",
        ".vb",
        ".vbe",
        ".vbs",
        ".vxd",
        ".workflow",
        ".wsf",
        ".wsh",
        ".zsh",
    }
)

_CONTROL_RE = re.compile(r"[\x00-\x1f\x7f]")


def _clean_name(raw: object) -> str:
    text = _CONTROL_RE.sub("", str(raw or "")).strip()
    # Drop any directory component, including Windows-style separators.
    text = PureWindowsPath(PurePosixPath(text).name).name
    text = text.replace("/", "").replace("\\", "")
    return text[:MAX_ATTACHMENT_NAME_CHARS]


def sanitize_file_name(raw: object, fallback: str = "attachment") -> str:
    name = _clean_name(raw)
    return name or fallback


def is_blocked_attachment_name(name: object) -> bool:
    cleaned = _clean_name(name).lower()
    if not cleaned:
        return False
    suffix = Path(cleaned).suffix.lower()
    return suffix in BLOCKED_EXTENSIONS


def validate_local_upload_path(raw_path: object) -> tuple[str, bytes]:
    """Read a user-picked local file after enforcing size and type limits."""
    text = str(raw_path or "").strip()
    if not text:
        raise MailboxError(
            "invalid_attachment_path",
            "Choose a file to attach.",
            status_code=400,
        )
    path = Path(text).expanduser()
    if not path.is_absolute():
        raise MailboxError(
            "invalid_attachment_path",
            "The attachment path must be absolute.",
            status_code=400,
        )
    try:
        resolved = path.resolve(strict=True)
    except (OSError, RuntimeError):
        raise MailboxError(
            "attachment_not_found",
            "The selected attachment file could not be found.",
            status_code=404,
        ) from None
    if not resolved.is_file():
        raise MailboxError(
            "attachment_not_a_file",
            "The selected attachment path is not a regular file.",
            status_code=400,
        )
    name = sanitize_file_name(resolved.name)
    if is_blocked_attachment_name(name):
        raise MailboxError(
            "attachment_blocked_type",
            "Executable and script files cannot be attached.",
            status_code=400,
        )
    try:
        size = resolved.stat().st_size
    except OSError:
        raise MailboxError(
            "attachment_unreadable",
            "The selected attachment could not be read.",
            status_code=400,
        ) from None
    if size > MAX_ATTACHMENT_BYTES:
        raise MailboxError(
            "attachment_too_large",
            "Attachments are limited to 10 MB per file.",
            status_code=413,
        )
    try:
        data = resolved.read_bytes()
    except OSError:
        raise MailboxError(
            "attachment_unreadable",
            "The selected attachment could not be read.",
            status_code=400,
        ) from None
    return name, data


def validate_save_destination(raw_path: object) -> Path:
    """Validate the native save-dialog destination before writing bytes."""
    text = str(raw_path or "").strip()
    if not text:
        raise MailboxError(
            "invalid_save_path",
            "Choose where to save the attachment.",
            status_code=400,
        )
    path = Path(text).expanduser()
    if not path.is_absolute():
        raise MailboxError(
            "invalid_save_path",
            "The save path must be absolute.",
            status_code=400,
        )
    try:
        resolved = path.resolve(strict=False)
    except (OSError, RuntimeError):
        raise MailboxError(
            "invalid_save_path",
            "The save path could not be resolved.",
            status_code=400,
        ) from None
    try:
        hermes_home = (Path.home() / ".hermes").resolve()
        if resolved == hermes_home or resolved.is_relative_to(hermes_home):
            raise MailboxError(
                "invalid_save_path",
                "Choose a destination outside the Hermes data folder.",
                status_code=400,
            )
    except (OSError, RuntimeError):
        pass
    if resolved.exists() and resolved.is_dir():
        raise MailboxError(
            "invalid_save_path",
            "The save path is a directory.",
            status_code=400,
        )
    if not resolved.parent.exists() or not resolved.parent.is_dir():
        raise MailboxError(
            "invalid_save_path",
            "The destination folder does not exist.",
            status_code=400,
        )
    return resolved


def decode_base64_content(raw: Any) -> bytes:
    if isinstance(raw, (bytes, bytearray)):
        return bytes(raw)
    text = "".join(str(raw or "").split())
    if not text:
        raise MailboxError(
            "invalid_attachment_content",
            "Zoho returned an empty attachment.",
            status_code=502,
        )
    try:
        return base64.b64decode(text, validate=True)
    except (binascii.Error, ValueError):
        raise MailboxError(
            "invalid_attachment_content",
            "Zoho returned an unreadable attachment payload.",
            status_code=502,
        ) from None


def encode_base64_content(data: bytes) -> str:
    return base64.b64encode(data).decode("ascii")


def write_attachment_file(raw_path: object, data: bytes) -> Path:
    destination = validate_save_destination(raw_path)
    try:
        destination.write_bytes(data)
    except OSError:
        raise MailboxError(
            "attachment_write_failed",
            "The attachment could not be saved to that location.",
            status_code=400,
        ) from None
    return destination
