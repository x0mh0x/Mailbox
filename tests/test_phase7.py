from __future__ import annotations

import asyncio
import importlib.util
import json
import unittest
from pathlib import Path
from unittest.mock import patch

from core.compose import build_compose_body, validate_compose_payload
from core.contracts import (
    ALLOWED_MAIL_TOOLS,
    TOOL_EXECUTE,
    TOOL_MAIL_APPLY_FLAG,
    TOOL_MAIL_APPLY_LABELS,
    TOOL_MAIL_CLEAR_FLAG,
    TOOL_MAIL_CREATE_LABEL,
    TOOL_MAIL_GET_MAIL,
    TOOL_MAIL_GET_MAIL_HTML,
    TOOL_MAIL_GET_MAIL_PLAIN_CONTENT,
    TOOL_MAIL_LIST_ATTACHMENTS,
    TOOL_MAIL_LIST_FOLDERS,
    TOOL_MAIL_LIST_LABELS,
    TOOL_MAIL_MOVE_MAILS,
    TOOL_MAIL_REMOVE_LABELS,
    TOOL_MAIL_SAVE_MAIL_DRAFT,
    TOOL_MAIL_SEND_MAIL,
)
from core.errors import MailboxError
from core.idempotency import SEND_LEDGER
from core.service import MailboxService
from tests.test_service import FOLDERS_DATA, execute_envelope

PLUGIN_ROOT = Path(__file__).resolve().parents[1]

DRAFT_RAW = {
    "messageId": "draft-1",
    "draftId": "draft-1",
    "folderId": "f-drafts",
    "subject": "Draft subject",
    "summary": "Draft snippet",
    "fromAddress": "primary@example.com",
    "toAddress": "Avery Stone &lt;avery.stone@example.com&gt;, bob@example.com",
    "ccAddress": "cc@example.com",
    "bccAddress": "bcc@example.com",
    "receivedTime": "1797424655617",
    "status": "1",
    "hasAttachment": "1",
    "flagId": "0",
    "labelId": "l1,l2",
}


class Phase7FakeMcp:
    def __init__(self) -> None:
        self.calls: list[tuple[str, str, dict, float]] = []

    def __call__(self, server, tool, arguments, *, timeout=30.0):
        self.calls.append((server, tool, dict(arguments), timeout))
        if tool != TOOL_EXECUTE:
            return {"ok": True, "result": {"tool": tool}}
        body = arguments.get("body") or {}
        name = body.get("tool_name")
        args = body.get("arguments") or {}
        if name == TOOL_MAIL_LIST_LABELS:
            return execute_envelope(
                {"labels": [{"labelId": "l1", "labelName": "Work", "labelColor": "#ffd700"}]}
            )
        if name == TOOL_MAIL_CREATE_LABEL:
            label = args["body"]["labelName"]
            return execute_envelope(
                {"labelId": "l2", "labelName": label, "labelColor": args["body"].get("labelColor", "")}
            )
        if name in {
            TOOL_MAIL_APPLY_LABELS,
            TOOL_MAIL_REMOVE_LABELS,
            TOOL_MAIL_APPLY_FLAG,
            TOOL_MAIL_CLEAR_FLAG,
            TOOL_MAIL_MOVE_MAILS,
            TOOL_MAIL_SEND_MAIL,
            TOOL_MAIL_SAVE_MAIL_DRAFT,
        }:
            return execute_envelope({"success": True, "tool": name, "args": args})
        if name == TOOL_MAIL_LIST_FOLDERS:
            return execute_envelope(FOLDERS_DATA)
        if name == TOOL_MAIL_GET_MAIL:
            return execute_envelope(DRAFT_RAW)
        if name == TOOL_MAIL_GET_MAIL_HTML:
            return execute_envelope({"htmlContent": "<p>Draft <strong>body</strong></p>"})
        if name == TOOL_MAIL_GET_MAIL_PLAIN_CONTENT:
            return execute_envelope({"plainContent": "Draft body"})
        if name == TOOL_MAIL_LIST_ATTACHMENTS:
            return execute_envelope(
                {
                    "message": {
                        "messageId": "draft-1",
                        "attachments": [
                            {
                                "attachmentId": "att-1",
                                "attachmentName": "note.txt",
                                "attachmentSize": 12,
                            }
                        ],
                    }
                }
            )
        return {"ok": False, "error": f"unexpected tool {name}"}

    def executed(self) -> list[dict]:
        return [c[2]["body"] for c in self.calls if c[1] == TOOL_EXECUTE]


class Phase7ServiceTests(unittest.TestCase):
    def setUp(self) -> None:
        SEND_LEDGER.reset()

    def tearDown(self) -> None:
        SEND_LEDGER.reset()

    def test_phase7_tools_are_allowlisted(self) -> None:
        for tool in (
            TOOL_MAIL_LIST_LABELS,
            TOOL_MAIL_CREATE_LABEL,
            TOOL_MAIL_APPLY_LABELS,
            TOOL_MAIL_REMOVE_LABELS,
            TOOL_MAIL_APPLY_FLAG,
            TOOL_MAIL_CLEAR_FLAG,
        ):
            self.assertIn(tool, ALLOWED_MAIL_TOOLS)

    def test_list_labels_normalizes(self) -> None:
        service = MailboxService(Phase7FakeMcp())
        labels = service.list_labels("acc-1")
        self.assertEqual(labels, [{"id": "l1", "name": "Work", "color": "#ffd700"}])

    def test_create_label_calls_tool_and_returns_label(self) -> None:
        fake = Phase7FakeMcp()
        service = MailboxService(fake)
        label = service.create_label("acc-1", "Urgent", "#ff0000")
        self.assertEqual(label, {"id": "l2", "name": "Urgent", "color": "#ff0000"})
        executed = fake.executed()[0]
        self.assertEqual(executed["tool_name"], TOOL_MAIL_CREATE_LABEL)
        self.assertEqual(
            executed["arguments"],
            {
                "path_variables": {"accountId": "acc-1"},
                "body": {"labelName": "Urgent", "labelColor": "#ff0000"},
            },
        )

    def test_create_label_rejects_empty_name(self) -> None:
        service = MailboxService(Phase7FakeMcp())
        with self.assertRaises(MailboxError) as ctx:
            service.create_label("acc-1", "  ")
        self.assertEqual(ctx.exception.code, "invalid_label_name")
        self.assertEqual(ctx.exception.status_code, 400)

    def test_apply_and_remove_labels(self) -> None:
        fake = Phase7FakeMcp()
        service = MailboxService(fake)
        service.apply_labels("acc-1", ["m-1", "m-2"], ["l1"], remove=False)
        service.apply_labels("acc-1", ["m-1"], ["l1"], remove=True)
        executed = fake.executed()
        self.assertEqual(executed[0]["tool_name"], TOOL_MAIL_APPLY_LABELS)
        self.assertEqual(
            executed[0]["arguments"],
            {
                "path_variables": {"accountId": "acc-1"},
                "body": {"messageIds": ["m-1", "m-2"], "labelIds": ["l1"]},
            },
        )
        self.assertEqual(executed[1]["tool_name"], TOOL_MAIL_REMOVE_LABELS)
        with self.assertRaises(MailboxError) as ctx:
            service.apply_labels("acc-1", [], ["l1"])
        self.assertEqual(ctx.exception.code, "invalid_message_ids")
        with self.assertRaises(MailboxError) as ctx2:
            service.apply_labels("acc-1", ["m-1"], [])
        self.assertEqual(ctx2.exception.code, "invalid_label_ids")

    def test_apply_flag_and_clear_flag(self) -> None:
        fake = Phase7FakeMcp()
        service = MailboxService(fake)
        service.apply_flag("acc-1", ["m-1"], "2")
        service.apply_flag("acc-1", ["m-1"], "0")
        executed = fake.executed()
        self.assertEqual(executed[0]["tool_name"], TOOL_MAIL_APPLY_FLAG)
        self.assertEqual(
            executed[0]["arguments"]["body"],
            {"flagId": 2, "messageIds": ["m-1"]},
        )
        self.assertEqual(executed[1]["tool_name"], TOOL_MAIL_CLEAR_FLAG)
        self.assertEqual(executed[1]["arguments"]["body"], {"messageIds": ["m-1"]})
        with self.assertRaises(MailboxError) as ctx:
            service.apply_flag("acc-1", ["m-1"], "9")
        self.assertEqual(ctx.exception.code, "invalid_flag")

    def test_move_messages(self) -> None:
        fake = Phase7FakeMcp()
        service = MailboxService(fake)
        service.move_messages("acc-1", ["m-1", "m-2"], "f-archive")
        executed = fake.executed()[0]
        self.assertEqual(executed["tool_name"], TOOL_MAIL_MOVE_MAILS)
        self.assertEqual(
            executed["arguments"],
            {
                "path_variables": {"accountId": "acc-1"},
                "body": {"destinationFolderId": "f-archive", "messageIds": ["m-1", "m-2"]},
            },
        )
        with self.assertRaises(MailboxError) as ctx:
            service.move_messages("acc-1", ["m-1"], "")
        self.assertEqual(ctx.exception.code, "invalid_folder_id")

    def test_get_draft_builds_compose_state(self) -> None:
        service = MailboxService(Phase7FakeMcp())
        draft = service.get_draft("acc-1", "draft-1")
        self.assertEqual(draft["draftId"], "draft-1")
        self.assertEqual(draft["messageId"], "draft-1")
        self.assertEqual(draft["to"], ["avery.stone@example.com", "bob@example.com"])
        self.assertEqual(draft["cc"], ["cc@example.com"])
        self.assertEqual(draft["bcc"], ["bcc@example.com"])
        self.assertEqual(draft["subject"], "Draft subject")
        self.assertEqual(draft["contentType"], "html")
        self.assertIn("<strong>body</strong>", draft["content"])
        self.assertEqual(
            draft["attachments"],
            [{"id": "att-1", "name": "note.txt", "size": 12}],
        )

    def test_send_mail_cleans_up_existing_draft_once(self) -> None:
        fake = Phase7FakeMcp()
        service = MailboxService(fake)
        payload = {
            "fromAddress": "primary@example.com",
            "toAddress": "friend@example.com",
            "subject": "Draft subject",
            "content": "Draft body",
            "draftId": "draft-1",
        }
        first = service.send_mail("acc-1", payload, "mailbox-draft-send-1")
        self.assertFalse(first["replayed"])
        second = service.send_mail("acc-1", payload, "mailbox-draft-send-1")
        self.assertTrue(second["replayed"])
        executed = fake.executed()
        moves = [item for item in executed if item["tool_name"] == TOOL_MAIL_MOVE_MAILS]
        self.assertEqual(len(moves), 1)
        self.assertEqual(moves[0]["arguments"]["body"]["messageIds"], ["draft-1"])
        self.assertEqual(moves[0]["arguments"]["body"]["destinationFolderId"], "f-trash")

    def test_compose_payload_supports_attachments_copy(self) -> None:
        payload = {
            "fromAddress": "primary@example.com",
            "toAddress": "friend@example.com",
            "subject": "Draft with attachment",
            "content": "Body",
            "attachmentsCopy": [{"messageId": "draft-1", "attachmentId": "att-1"}],
        }
        validated = validate_compose_payload(payload, mode="send")
        body = build_compose_body(validated, idempotency_key="mailbox-copy-1")
        self.assertEqual(
            body["attachmentsCopy"],
            [{"messageId": "draft-1", "attachmentId": "att-1"}],
        )
        with self.assertRaises(MailboxError) as ctx:
            validate_compose_payload(
                {**payload, "attachmentsCopy": [{"messageId": "draft-1"}]},
                mode="send",
            )
        self.assertEqual(ctx.exception.code, "invalid_attachments")


class Phase7RouteFakeService:
    def __init__(self) -> None:
        self.calls: list[tuple[str, tuple, dict]] = []

    def list_labels(self, account_id="me"):
        self.calls.append(("list_labels", (account_id,), {}))
        return [{"id": "l1", "name": "Work", "color": "#ffd700"}]

    def create_label(self, account_id, name, color=None):
        self.calls.append(("create_label", (account_id, name, color), {}))
        return {"id": "l2", "name": name, "color": color or ""}

    def apply_labels(self, account_id, message_ids, label_ids, *, remove=False):
        self.calls.append(
            ("apply_labels", (account_id, list(message_ids), list(label_ids)), {"remove": remove})
        )
        return {"success": True}

    def apply_flag(self, account_id, message_ids, flag_id):
        self.calls.append(("apply_flag", (account_id, list(message_ids), flag_id), {}))
        return {"success": True}

    def move_messages(self, account_id, message_ids, folder_id):
        self.calls.append(("move_messages", (account_id, list(message_ids), folder_id), {}))
        return {"success": True}

    def get_draft(self, account_id, message_id):
        self.calls.append(("get_draft", (account_id, message_id), {}))
        return {
            "draftId": message_id,
            "messageId": message_id,
            "to": ["friend@example.com"],
            "cc": [],
            "bcc": [],
            "subject": "Draft subject",
            "content": "Draft body",
            "contentType": "plaintext",
            "bodyTruncated": False,
            "attachments": [],
        }


class Phase7RouteRuntime:
    def __init__(self, service):
        self.service = service

    def has_context(self) -> bool:
        return True

    def get_service(self):
        return self.service


def load_api_module():
    spec = importlib.util.spec_from_file_location(
        "mailbox_plugin_api_phase7_under_test",
        PLUGIN_ROOT / "dashboard" / "plugin_api.py",
    )
    assert spec and spec.loader
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def body(response):
    return json.loads(response.body.decode())


def run(coro):
    return asyncio.run(coro)


class Phase7RouteTests(unittest.TestCase):
    def setUp(self) -> None:
        self.api = load_api_module()
        self.service = Phase7RouteFakeService()
        self.runtime = Phase7RouteRuntime(self.service)
        self.patcher = patch.object(self.api, "_find_runtime", return_value=self.runtime)
        self.patcher.start()

    def tearDown(self) -> None:
        self.patcher.stop()

    def test_router_exposes_phase7_paths(self) -> None:
        paths = {route.path for route in self.api.router.routes}
        self.assertTrue(
            {
                "/labels",
                "/messages/labels",
                "/messages/flag",
                "/messages/move",
                "/drafts/{message_id}",
            }.issubset(paths)
        )

    def test_label_routes(self) -> None:
        listed = run(self.api.labels(accountId="acc-1"))
        self.assertEqual(listed.status_code, 200)
        self.assertEqual(body(listed)["labels"][0]["name"], "Work")
        self.assertIn(("list_labels", ("acc-1",), {}), self.service.calls)

        created = run(
            self.api.create_label({"accountId": "acc-1", "name": "Urgent", "color": "#ff0000"})
        )
        self.assertEqual(created.status_code, 200)
        self.assertEqual(body(created)["label"]["name"], "Urgent")
        self.assertIn(("create_label", ("acc-1", "Urgent", "#ff0000"), {}), self.service.calls)

        missing = run(self.api.create_label({"accountId": "acc-1", "name": "  "}))
        self.assertEqual(missing.status_code, 400)

    def test_message_label_routes(self) -> None:
        applied = run(
            self.api.message_labels(
                {"accountId": "acc-1", "messageIds": ["m-1"], "labelIds": ["l1"], "action": "apply"}
            )
        )
        self.assertEqual(applied.status_code, 200)
        self.assertIn(
            ("apply_labels", ("acc-1", ["m-1"], ["l1"]), {"remove": False}),
            self.service.calls,
        )
        removed = run(
            self.api.message_labels(
                {"accountId": "acc-1", "messageIds": ["m-1"], "labelIds": ["l1"], "action": "remove"}
            )
        )
        self.assertEqual(removed.status_code, 200)
        self.assertIn(
            ("apply_labels", ("acc-1", ["m-1"], ["l1"]), {"remove": True}),
            self.service.calls,
        )
        bad_action = run(
            self.api.message_labels(
                {"accountId": "acc-1", "messageIds": ["m-1"], "labelIds": ["l1"], "action": "x"}
            )
        )
        self.assertEqual(bad_action.status_code, 400)
        bad_labels = run(
            self.api.message_labels(
                {"accountId": "acc-1", "messageIds": ["m-1"], "labelIds": [], "action": "apply"}
            )
        )
        self.assertEqual(bad_labels.status_code, 400)

    def test_flag_and_move_routes(self) -> None:
        flagged = run(
            self.api.message_flag(
                {"accountId": "acc-1", "messageIds": ["m-1"], "flagId": "2"}
            )
        )
        self.assertEqual(flagged.status_code, 200)
        self.assertIn(("apply_flag", ("acc-1", ["m-1"], "2"), {}), self.service.calls)

        bad_flag = run(
            self.api.message_flag(
                {"accountId": "acc-1", "messageIds": ["m-1"], "flagId": "9"}
            )
        )
        self.assertEqual(bad_flag.status_code, 400)

        moved = run(
            self.api.message_move(
                {"accountId": "acc-1", "messageIds": ["m-1"], "folderId": "f-archive"}
            )
        )
        self.assertEqual(moved.status_code, 200)
        self.assertIn(("move_messages", ("acc-1", ["m-1"], "f-archive"), {}), self.service.calls)

        bad_folder = run(
            self.api.message_move(
                {"accountId": "acc-1", "messageIds": ["m-1"], "folderId": "bad folder"}
            )
        )
        self.assertEqual(bad_folder.status_code, 400)

    def test_draft_detail_route(self) -> None:
        response = run(self.api.draft_detail("draft-1", accountId="acc-1"))
        self.assertEqual(response.status_code, 200)
        payload = body(response)
        self.assertEqual(payload["draft"]["draftId"], "draft-1")
        self.assertEqual(payload["draft"]["to"], ["friend@example.com"])
        self.assertIn(("get_draft", ("acc-1", "draft-1"), {}), self.service.calls)

        invalid = run(self.api.draft_detail("bad id", accountId="acc-1"))
        self.assertEqual(invalid.status_code, 400)


if __name__ == "__main__":
    unittest.main()
