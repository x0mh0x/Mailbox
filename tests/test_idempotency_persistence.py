from __future__ import annotations

import json
import tempfile
import time
import unittest
from pathlib import Path

from core.contracts import TOOL_EXECUTE, TOOL_MAIL_SEND_MAIL
from core.errors import MailboxError
from core.idempotency import SendLedger
from core.service import MailboxService


SEND_PAYLOAD = {
    "fromAddress": "primary@example.com",
    "toAddress": "friend@example.com",
    "subject": "Hello",
    "content": "Body",
}


class CountingSendMcp:
    def __init__(self) -> None:
        self.calls: list[dict] = []

    def __call__(self, server, tool, arguments, *, timeout=30.0):
        self.calls.append(dict(arguments))
        assert tool == TOOL_EXECUTE
        body = arguments["body"]
        assert body["tool_name"] == TOOL_MAIL_SEND_MAIL
        return {
            "ok": True,
            "result": json.dumps(
                {
                    "headers": {"content-type": "application/json"},
                    "status": "200 OK",
                    "data": {
                        "requestId": "req-1",
                        "status": {"code": 200, "description": "Success"},
                        "data": {"sent": True, "messageId": "m-sent-1"},
                    },
                }
            ),
        }


class SendLedgerPersistenceTests(unittest.TestCase):
    def setUp(self) -> None:
        self.tmp = tempfile.TemporaryDirectory()
        self.path = Path(self.tmp.name) / "nested" / "send-ledger.json"

    def tearDown(self) -> None:
        self.tmp.cleanup()

    def test_completed_send_replays_across_ledger_instances(self) -> None:
        first = SendLedger(path=self.path)
        self.assertEqual(first.begin("mailbox-persist-key-1")[0], "new")
        first.complete("mailbox-persist-key-1", {"sent": True, "messageId": "m-1"})

        second = SendLedger(path=self.path)
        state, result = second.begin("mailbox-persist-key-1")
        self.assertEqual(state, "sent")
        self.assertEqual(result, {"sent": True, "messageId": "m-1"})
        self.assertEqual(self.path.stat().st_mode & 0o777, 0o600)

    def test_in_progress_send_becomes_uncertain_after_restart(self) -> None:
        first = SendLedger(path=self.path)
        self.assertEqual(first.begin("mailbox-persist-key-2")[0], "new")

        restarted = SendLedger(path=self.path)
        with self.assertRaises(MailboxError) as ctx:
            restarted.begin("mailbox-persist-key-2")
        self.assertEqual(ctx.exception.code, "send_outcome_uncertain")
        persisted = json.loads(self.path.read_text(encoding="utf-8"))
        self.assertEqual(persisted["entries"]["mailbox-persist-key-2"]["state"], "uncertain")

    def test_uncertain_outcome_persists_and_blocks_retry(self) -> None:
        first = SendLedger(path=self.path)
        first.begin("mailbox-persist-key-3")
        first.uncertain("mailbox-persist-key-3", "Zoho timed out")

        second = SendLedger(path=self.path)
        with self.assertRaises(MailboxError) as ctx:
            second.begin("mailbox-persist-key-3")
        self.assertEqual(ctx.exception.code, "send_outcome_uncertain")

        third = SendLedger(path=self.path)
        with self.assertRaises(MailboxError) as ctx:
            third.begin("mailbox-persist-key-3")
        self.assertEqual(ctx.exception.code, "send_outcome_uncertain")

    def test_definite_failure_is_cleared_and_can_be_retried_after_restart(self) -> None:
        first = SendLedger(path=self.path)
        first.begin("mailbox-persist-key-4")
        first.fail("mailbox-persist-key-4")

        second = SendLedger(path=self.path)
        self.assertEqual(second.begin("mailbox-persist-key-4")[0], "new")

    def test_expired_entries_are_pruned_on_reload(self) -> None:
        ledger = SendLedger(path=self.path)
        ledger.begin("mailbox-persist-key-5")
        ledger.complete("mailbox-persist-key-5", {"sent": True})
        raw = json.loads(self.path.read_text(encoding="utf-8"))
        raw["entries"]["mailbox-persist-key-5"]["updated_at"] = time.time() - 20
        self.path.write_text(json.dumps(raw), encoding="utf-8")

        restarted = SendLedger(path=self.path, ttl_seconds=5)
        self.assertEqual(restarted.begin("mailbox-persist-key-5")[0], "new")
        persisted = json.loads(self.path.read_text(encoding="utf-8"))
        self.assertEqual(persisted["entries"]["mailbox-persist-key-5"]["state"], "in_progress")

    def test_corrupt_ledger_starts_empty_instead_of_breaking_sends(self) -> None:
        self.path.parent.mkdir(parents=True, exist_ok=True)
        self.path.write_text("{not valid json", encoding="utf-8")
        ledger = SendLedger(path=self.path)
        self.assertEqual(ledger.begin("mailbox-persist-key-6")[0], "new")
        self.assertTrue(self.path.exists())

        self.path.write_text("{not valid json", encoding="utf-8")
        restarted = SendLedger(path=self.path)
        self.assertEqual(restarted.begin("mailbox-persist-key-7")[0], "new")

    def test_service_replays_sent_result_after_restart_without_second_mcp_call(self) -> None:
        mcp = CountingSendMcp()
        first = MailboxService(mcp, ledger=SendLedger(path=self.path))
        sent = first.send_mail("acc-1", SEND_PAYLOAD, "mailbox-persist-key-7")
        self.assertFalse(sent["replayed"])
        self.assertEqual(len(mcp.calls), 1)

        restarted_mcp = CountingSendMcp()
        restarted = MailboxService(restarted_mcp, ledger=SendLedger(path=self.path))
        replayed = restarted.send_mail("acc-1", SEND_PAYLOAD, "mailbox-persist-key-7")
        self.assertTrue(replayed["replayed"])
        self.assertEqual(replayed["result"], sent["result"])
        self.assertEqual(len(restarted_mcp.calls), 0)

    def test_service_blocks_in_progress_key_after_restart(self) -> None:
        first = MailboxService(CountingSendMcp(), ledger=SendLedger(path=self.path))
        first._ledger.begin("mailbox-persist-key-8")

        restarted_mcp = CountingSendMcp()
        restarted = MailboxService(restarted_mcp, ledger=SendLedger(path=self.path))
        with self.assertRaises(MailboxError) as ctx:
            restarted.send_mail(
                "acc-1", SEND_PAYLOAD, "mailbox-persist-key-8"
            )
        self.assertEqual(ctx.exception.code, "send_outcome_uncertain")
        self.assertEqual(len(restarted_mcp.calls), 0)


if __name__ == "__main__":
    unittest.main()
