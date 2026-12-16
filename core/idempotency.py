"""Idempotency ledger for outbound send operations.

Zoho's ``applicationMessageId`` is echoed for correlation, but the plugin also
keeps a single-flight ledger so a retried UI request cannot trigger a second
send while a send is in flight or after an uncertain timeout.

The gateway runtime uses a file-backed ledger (under
``$HERMES_HOME/plugin-data/mailbox/send-ledger.json``) so duplicate-send
protection survives gateway restarts. Unit tests and standalone callers can use
an in-memory ledger by omitting ``path``.
"""

from __future__ import annotations

import json
import logging
import os
import tempfile
import threading
import time
from dataclasses import dataclass
from pathlib import Path
from typing import Any

from .errors import MailboxError

logger = logging.getLogger(__name__)

_LEDGER_VERSION = 1
DEFAULT_TTL_SECONDS = 24 * 3600.0
DEFAULT_MAX_ENTRIES = 1000


@dataclass
class _SendEntry:
    state: str
    result: Any = None
    error: str | None = None
    updated_at: float = 0.0


def default_ledger_path() -> Path:
    """Default persisted ledger path for the running Hermes profile."""
    home = os.environ.get("HERMES_HOME")
    base = Path(home) if home else (Path.home() / ".hermes")
    return base / "plugin-data" / "mailbox" / "send-ledger.json"


class SendLedger:
    def __init__(
        self,
        *,
        ttl_seconds: float = DEFAULT_TTL_SECONDS,
        max_entries: int = DEFAULT_MAX_ENTRIES,
        path: Path | str | None = None,
    ) -> None:
        self._ttl = ttl_seconds
        self._max_entries = max_entries
        self._entries: dict[str, _SendEntry] = {}
        self._lock = threading.Lock()
        self._path = Path(path) if path else None
        if self._path is not None:
            self._load()

    @property
    def path(self) -> Path | None:
        return self._path

    def _load(self) -> None:
        if self._path is None:
            return
        try:
            raw = self._path.read_text(encoding="utf-8")
        except FileNotFoundError:
            return
        except OSError:
            logger.warning("Mailbox send ledger could not be read from %s", self._path, exc_info=True)
            return
        try:
            data = json.loads(raw)
        except (TypeError, ValueError):
            logger.warning("Mailbox send ledger at %s is corrupt; starting empty", self._path)
            return
        raw_entries = data.get("entries") if isinstance(data, dict) else None
        if not isinstance(raw_entries, dict):
            return
        now = time.time()
        loaded: dict[str, _SendEntry] = {}
        changed = False
        for key, item in raw_entries.items():
            if not isinstance(key, str) or not isinstance(item, dict):
                continue
            state = str(item.get("state") or "")
            try:
                updated_at = float(item.get("updated_at"))
            except (TypeError, ValueError):
                updated_at = 0.0
            if now - updated_at > self._ttl:
                changed = True
                continue
            if state == "sent":
                loaded[key] = _SendEntry(
                    state="sent",
                    result=item.get("result"),
                    updated_at=updated_at,
                )
            elif state == "in_progress":
                # The previous process died mid-send: treat the outcome as uncertain.
                loaded[key] = _SendEntry(
                    state="uncertain",
                    error="The previous send was interrupted by a gateway restart.",
                    updated_at=updated_at,
                )
                changed = True
            elif state == "uncertain":
                loaded[key] = _SendEntry(
                    state="uncertain",
                    error=str(item.get("error") or ""),
                    updated_at=updated_at,
                )
        self._entries = loaded
        if self._prune_locked():
            changed = True
        if changed:
            self._persist_locked()

    def _prune_locked(self) -> bool:
        now = time.time()
        before = len(self._entries)
        expired = [
            key
            for key, entry in self._entries.items()
            if now - entry.updated_at > self._ttl
        ]
        for key in expired:
            self._entries.pop(key, None)
        while len(self._entries) > self._max_entries:
            oldest = min(self._entries, key=lambda key: self._entries[key].updated_at)
            self._entries.pop(oldest, None)
        return len(self._entries) != before

    def _persist_locked(self) -> None:
        if self._path is None:
            return
        payload = {
            "version": _LEDGER_VERSION,
            "entries": {
                key: {
                    "state": entry.state,
                    "result": entry.result,
                    "error": entry.error,
                    "updated_at": entry.updated_at,
                }
                for key, entry in self._entries.items()
            },
        }
        try:
            self._path.parent.mkdir(parents=True, exist_ok=True, mode=0o700)
            fd, tmp_name = tempfile.mkstemp(
                prefix=".send-ledger.",
                suffix=".tmp",
                dir=str(self._path.parent),
            )
            try:
                try:
                    os.fchmod(fd, 0o600)
                except (AttributeError, OSError):
                    pass
                with os.fdopen(fd, "w", encoding="utf-8") as handle:
                    json.dump(payload, handle, separators=(",", ":"), sort_keys=True)
                    handle.flush()
                    try:
                        os.fsync(handle.fileno())
                    except OSError:
                        pass
                os.replace(tmp_name, self._path)
                try:
                    os.chmod(self._path, 0o600)
                except OSError:
                    pass
            except Exception:
                try:
                    os.unlink(tmp_name)
                except OSError:
                    pass
                raise
        except OSError:
            # A ledger write failure must never turn a send into an error.
            logger.warning(
                "Mailbox send ledger could not be persisted to %s",
                self._path,
                exc_info=True,
            )

    def begin(self, key: str) -> tuple[str, Any]:
        with self._lock:
            pruned = self._prune_locked()
            entry = self._entries.get(key)
            if entry is not None:
                if entry.state == "sent":
                    if pruned:
                        self._persist_locked()
                    return "sent", entry.result
                if entry.state == "in_progress":
                    raise MailboxError(
                        "send_in_progress",
                        "This message is already being sent. Wait for the result before retrying.",
                        status_code=409,
                    )
                if entry.state == "uncertain":
                    raise MailboxError(
                        "send_outcome_uncertain",
                        "The previous send outcome is uncertain. Check Sent before trying again.",
                        status_code=409,
                    )
                # A definite failure may be retried with the same key.
                self._entries.pop(key, None)
            self._entries[key] = _SendEntry(
                state="in_progress",
                updated_at=time.time(),
            )
            self._persist_locked()
            return "new", None

    def complete(self, key: str, result: Any) -> None:
        with self._lock:
            self._entries[key] = _SendEntry(
                state="sent",
                result=result,
                updated_at=time.time(),
            )
            self._persist_locked()

    def fail(self, key: str) -> None:
        with self._lock:
            self._entries.pop(key, None)
            self._persist_locked()

    def uncertain(self, key: str, message: str) -> None:
        with self._lock:
            self._entries[key] = _SendEntry(
                state="uncertain",
                error=message,
                updated_at=time.time(),
            )
            self._persist_locked()

    def reset(self) -> None:
        with self._lock:
            self._entries.clear()
            self._persist_locked()


SEND_LEDGER = SendLedger()
