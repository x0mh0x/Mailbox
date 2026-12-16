from __future__ import annotations

import asyncio
import json
import unittest
from pathlib import Path
from unittest.mock import patch

PLUGIN_ROOT = Path(__file__).resolve().parents[1]


def load_api_module():
    import importlib.util

    spec = importlib.util.spec_from_file_location(
        "mailbox_plugin_api_optional_under_test",
        PLUGIN_ROOT / "dashboard" / "plugin_api.py",
    )
    assert spec and spec.loader
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def body(response):
    return json.loads(response.body.decode())


class FakeOptionalService:
    def __init__(self) -> None:
        self.calls: list[tuple[str, tuple, dict]] = []

    def search_messages(self, account_id, filters, *, limit=20, page_token=None, user_query=None):
        self.calls.append(
            (
                "search_messages",
                (account_id, dict(filters)),
                {"limit": limit, "page_token": page_token, "user_query": user_query},
            )
        )
        return {"messages": [{"id": "m-1"}], "nextPageToken": "tok"}

    def get_conversation(self, account_id, thread_id):
        self.calls.append(("get_conversation", (account_id, thread_id), {}))
        return {
            "threadId": thread_id,
            "info": {"threadId": thread_id, "count": 2},
            "messages": [{"id": "m-1"}],
            "nextPageToken": None,
        }

    def set_thread_read_state(self, account_id, thread_ids, *, read):
        self.calls.append(("set_thread_read_state", (account_id, list(thread_ids)), {"read": read}))
        return {"success": True}

    def list_attachments(self, account_id, message_id):
        self.calls.append(("list_attachments", (account_id, message_id), {}))
        return [{"id": "att-1", "name": "report.txt", "size": 5, "inline": False}]

    def save_attachment(self, account_id, message_id, attachment_id, path):
        self.calls.append(
            (
                "save_attachment",
                (account_id, message_id, attachment_id, path),
                {},
            )
        )
        return {"path": path, "fileName": "report.txt", "size": 5}

    def upload_attachment(self, account_id, path):
        self.calls.append(("upload_attachment", (account_id, path), {}))
        return {
            "fileName": "note.txt",
            "size": 5,
            "reference": {"fileId": "/tmp/upload/note.txt"},
        }


class FakeRuntime:
    def __init__(self, service: FakeOptionalService) -> None:
        self.service = service

    def has_context(self) -> bool:
        return True

    def get_service(self) -> FakeOptionalService:
        return self.service


def run(coro):
    return asyncio.run(coro)


class OptionalRouteTests(unittest.TestCase):
    def setUp(self) -> None:
        self.api = load_api_module()
        self.service = FakeOptionalService()
        self.runtime = FakeRuntime(self.service)
        self.patcher = patch.object(self.api, "_find_runtime", return_value=self.runtime)
        self.patcher.start()

    def tearDown(self) -> None:
        self.patcher.stop()

    def test_router_exposes_optional_paths(self) -> None:
        paths = {route.path for route in self.api.router.routes}
        self.assertTrue(
            {
                "/search",
                "/conversations/{thread_id}",
                "/threads/read-state",
                "/messages/{message_id}/attachments",
                "/messages/{message_id}/attachments/{attachment_id}/save",
                "/attachments/upload",
            }.issubset(paths)
        )

    def test_search_route_maps_filters_and_pagination(self) -> None:
        response = run(
            self.api.search_messages(
                accountId="acc-1",
                text=" roadmap ",
                from_="avery",
                dateFrom="2026-12-01",
                dateTo="2026-12-16",
                folderId="f-inbox",
                status="unread",
                hasAttachment=True,
                limit=10,
                pageToken="cursor-1",
                userQuery="roadmap emails",
            )
        )
        self.assertEqual(response.status_code, 200)
        payload = body(response)
        self.assertEqual(payload["messages"][0]["id"], "m-1")
        self.assertEqual(payload["nextPageToken"], "tok")
        name, args, kwargs = self.service.calls[-1]
        self.assertEqual(name, "search_messages")
        self.assertEqual(
            args,
            (
                "acc-1",
                {
                    "text": "roadmap",
                    "from": "avery",
                    "date_from": "2026-12-01",
                    "date_to": "2026-12-16",
                    "folder_id": "f-inbox",
                    "status": "unread",
                    "has_attachment": True,
                },
            ),
        )
        self.assertEqual(
            kwargs,
            {"limit": 10, "page_token": "cursor-1", "user_query": "roadmap emails"},
        )

    def test_search_route_validates_inputs(self) -> None:
        bad_status = run(self.api.search_messages(status="flagged"))
        self.assertEqual(bad_status.status_code, 400)
        self.assertEqual(body(bad_status)["error"]["code"], "invalid_status")

        bad_date = run(self.api.search_messages(dateFrom="12/16/2026"))
        self.assertEqual(bad_date.status_code, 400)
        self.assertEqual(body(bad_date)["error"]["code"], "invalid_search_date")

        reversed_dates = run(
            self.api.search_messages(dateFrom="2026-12-16", dateTo="2026-12-01")
        )
        self.assertEqual(reversed_dates.status_code, 400)

        bad_limit = run(self.api.search_messages(limit=26))
        self.assertEqual(bad_limit.status_code, 400)

    def test_conversation_and_thread_routes(self) -> None:
        response = run(self.api.conversation_detail("th-1", accountId="acc-1"))
        self.assertEqual(response.status_code, 200)
        payload = body(response)
        self.assertEqual(payload["threadId"], "th-1")
        self.assertEqual(payload["info"]["count"], 2)
        self.assertIn(("get_conversation", ("acc-1", "th-1"), {}), self.service.calls)

        invalid = run(self.api.conversation_detail("bad id", accountId="acc-1"))
        self.assertEqual(invalid.status_code, 400)

        read = run(
            self.api.thread_read_state(
                {"accountId": "acc-1", "threadIds": ["th-1", "th-2"], "read": True}
            )
        )
        self.assertEqual(read.status_code, 200)
        self.assertIn(
            ("set_thread_read_state", ("acc-1", ["th-1", "th-2"]), {"read": True}),
            self.service.calls,
        )

        invalid_threads = run(
            self.api.thread_read_state({"accountId": "acc-1", "threadIds": [], "read": True})
        )
        self.assertEqual(invalid_threads.status_code, 400)
        invalid_read = run(
            self.api.thread_read_state({"accountId": "acc-1", "threadIds": ["th-1"], "read": "yes"})
        )
        self.assertEqual(invalid_read.status_code, 400)

    def test_attachment_routes(self) -> None:
        listed = run(self.api.message_attachments("m-1", accountId="acc-1"))
        self.assertEqual(listed.status_code, 200)
        self.assertEqual(body(listed)["attachments"][0]["id"], "att-1")
        self.assertIn(("list_attachments", ("acc-1", "m-1"), {}), self.service.calls)

        saved = run(
            self.api.save_attachment(
                "m-1",
                "att-1",
                {"accountId": "acc-1", "path": "/tmp/out/report.txt"},
            )
        )
        self.assertEqual(saved.status_code, 200)
        self.assertEqual(body(saved)["fileName"], "report.txt")
        self.assertIn(
            (
                "save_attachment",
                ("acc-1", "m-1", "att-1", "/tmp/out/report.txt"),
                {},
            ),
            self.service.calls,
        )

        missing_path = run(self.api.save_attachment("m-1", "att-1", {"accountId": "acc-1"}))
        self.assertEqual(missing_path.status_code, 400)

        uploaded = run(
            self.api.upload_attachment({"accountId": "acc-1", "path": "/tmp/in/note.txt"})
        )
        self.assertEqual(uploaded.status_code, 200)
        self.assertEqual(body(uploaded)["attachment"]["fileName"], "note.txt")
        self.assertIn(
            ("upload_attachment", ("acc-1", "/tmp/in/note.txt"), {}),
            self.service.calls,
        )

        missing_upload = run(self.api.upload_attachment({"accountId": "acc-1"}))
        self.assertEqual(missing_upload.status_code, 400)


if __name__ == "__main__":
    unittest.main()
