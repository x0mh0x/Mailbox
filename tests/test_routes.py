from __future__ import annotations

import asyncio
import importlib.util
import json
import unittest
from pathlib import Path
from unittest.mock import patch

from core.errors import MailboxError

PLUGIN_ROOT = Path(__file__).resolve().parents[1]


def load_api_module():
    spec = importlib.util.spec_from_file_location(
        "mailbox_plugin_api_under_test",
        PLUGIN_ROOT / "dashboard" / "plugin_api.py",
    )
    assert spec and spec.loader
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def body(response):
    return json.loads(response.body.decode())


class FakeService:
    def __init__(self) -> None:
        self.calls: list[tuple[str, tuple, dict]] = []

    def list_accounts(self):
        self.calls.append(("list_accounts", (), {}))
        return [{"accountId": "acc-1", "email": "p@example.com", "displayName": "Primary", "isPrimary": True}]

    def list_folders(self, account_id="me", *, refresh=False):
        self.calls.append(("list_folders", (account_id,), {"refresh": refresh}))
        return [{"id": "f-inbox", "name": "Inbox", "type": "Inbox", "icon": "inbox"}]

    def list_messages(self, account_id, **kwargs):
        self.calls.append(("list_messages", (account_id,), kwargs))
        return {"messages": [{"id": "m-1", "subject": "Hello"}], "nextPageToken": None}

    def get_message(self, account_id, message_id, *, load_images=False):
        self.calls.append(("get_message", (account_id, message_id), {"load_images": load_images}))
        return {
            "id": message_id,
            "subject": "Hello",
            "bodyMode": "html",
            "bodyHtml": "<p>Hi</p>",
            "bodyText": "Hi",
            "imagesLoaded": load_images,
        }

    def set_read_state(self, account_id, message_ids, *, read):
        self.calls.append(("set_read_state", (account_id, list(message_ids)), {"read": read}))
        return {"success": True}

    def archive_messages(self, account_id, message_ids, *, archive):
        self.calls.append(("archive_messages", (account_id, list(message_ids)), {"archive": archive}))
        return {"success": True}

    def move_to_trash(self, account_id, message_ids):
        self.calls.append(("move_to_trash", (account_id, list(message_ids)), {}))
        return {"success": True}

    def restore_from_trash(self, account_id, message_ids):
        self.calls.append(("restore_from_trash", (account_id, list(message_ids)), {}))
        return {"success": True}

    def save_draft(self, account_id, payload):
        self.calls.append(("save_draft", (account_id,), {"payload": dict(payload)}))
        return {"draftId": "draft-1"}

    def send_mail(self, account_id, payload, idempotency_key):
        self.calls.append(
            ("send_mail", (account_id,), {"payload": dict(payload), "idempotency_key": idempotency_key})
        )
        return {"result": {"sent": True}, "idempotencyKey": idempotency_key, "replayed": False}

    def reply_to_message(self, account_id, message_id, payload, idempotency_key):
        self.calls.append(
            (
                "reply_to_message",
                (account_id, message_id),
                {"payload": dict(payload), "idempotency_key": idempotency_key},
            )
        )
        return {"result": {"sent": True}, "idempotencyKey": idempotency_key, "replayed": False}

    def forward_message(self, account_id, message_id, payload, idempotency_key):
        self.calls.append(
            (
                "forward_message",
                (account_id, message_id),
                {"payload": dict(payload), "idempotency_key": idempotency_key},
            )
        )
        return {"result": {"sent": True}, "idempotencyKey": idempotency_key, "replayed": False}


class FakeRuntime:
    def __init__(self, service: FakeService | None) -> None:
        self.service = service

    def has_context(self) -> bool:
        return self.service is not None

    def get_service(self) -> FakeService:
        assert self.service is not None
        return self.service

    def summarize_message(self, account_id, message_id):
        assert self.service is not None
        self.service.calls.append(("summarize_message", (account_id, message_id), {}))
        return {
            "messageId": message_id,
            "summary": {
                "tldr": "Short summary.",
                "keyPoints": ["Key point"],
                "actionItems": [],
                "dates": [],
                "provider": "test-provider",
                "model": "test-model",
            },
        }

    def summarize_thread(self, account_id, thread_id):
        assert self.service is not None
        self.service.calls.append(("summarize_thread", (account_id, thread_id), {}))
        return {
            "threadId": thread_id,
            "summary": {
                "tldr": "Thread summary.",
                "keyPoints": ["Key point"],
                "actionItems": [],
                "dates": [],
                "pending": "Awaiting a reply.",
                "provider": "test-provider",
                "model": "test-model",
            },
        }

    def improve_draft(self, text, *, action, tone=""):
        if action not in {"rewrite", "shorten", "expand", "change_tone"}:
            raise MailboxError(
                "invalid_ai_request",
                "action must be rewrite, shorten, expand, or change_tone.",
                status_code=400,
            )
        assert self.service is not None
        self.service.calls.append(
            ("improve_draft", (text,), {"action": action, "tone": tone})
        )
        return {
            "text": "Improved draft text",
            "action": action,
            "tone": tone,
            "provider": "test-provider",
            "model": "test-model",
        }

    def draft_reply(self, account_id, message_id, *, intent, tone, length, instruction=""):
        assert self.service is not None
        self.service.calls.append(
            (
                "draft_reply",
                (account_id, message_id),
                {
                    "intent": intent,
                    "tone": tone,
                    "length": length,
                    "instruction": instruction,
                },
            )
        )
        return {
            "messageId": message_id,
            "draft": {
                "text": "Draft reply text",
                "intent": intent,
                "tone": tone,
                "length": length,
                "provider": "test-provider",
                "model": "test-model",
            },
        }


def run(coro):
    return asyncio.run(coro)


class MailboxRouteTests(unittest.TestCase):
    def setUp(self) -> None:
        self.api = load_api_module()
        self.service = FakeService()
        self.runtime = FakeRuntime(self.service)
        self.patcher = patch.object(self.api, "_find_runtime", return_value=self.runtime)
        self.patcher.start()

    def tearDown(self) -> None:
        self.patcher.stop()

    def test_router_exposes_phase2_paths(self) -> None:
        paths = {route.path for route in self.api.router.routes}
        self.assertTrue(
            {
                "/health",
                "/accounts",
                "/folders",
                "/messages",
                "/messages/{message_id}",
                "/messages/{message_id}/summarize",
                "/messages/{message_id}/reply-draft",
                "/ai/improve-draft",
                "/messages/read-state",
                "/messages/archive",
                "/messages/trash",
                "/messages/restore",
                "/drafts",
                "/messages/send",
                "/messages/{message_id}/reply",
                "/messages/{message_id}/forward",
            }.issubset(paths)
        )

    def test_health_reports_phase5_and_context(self) -> None:
        result = run(self.api.health())
        self.assertEqual(result["phase"], 5)
        self.assertTrue(result["context_ready"])

    def test_read_routes_return_normalized_payloads(self) -> None:
        accounts = run(self.api.accounts())
        self.assertEqual(accounts.status_code, 200)
        self.assertEqual(body(accounts)["accounts"][0]["accountId"], "acc-1")

        folders = run(self.api.folders(accountId="acc-1", refresh=True))
        self.assertEqual(folders.status_code, 200)
        self.assertEqual(body(folders)["folders"][0]["name"], "Inbox")
        self.assertIn(("list_folders", ("acc-1",), {"refresh": True}), self.service.calls)

        messages = run(
            self.api.messages(
                accountId="acc-1",
                folderId="f-inbox",
                limit=5,
                pageToken=None,
                status="unread",
            )
        )
        self.assertEqual(messages.status_code, 200)
        self.assertEqual(body(messages)["messages"][0]["id"], "m-1")
        self.assertEqual(
            self.service.calls[-1],
            (
                "list_messages",
                ("acc-1",),
                {"folder_id": "f-inbox", "limit": 5, "page_token": None, "status": "unread"},
            ),
        )

        detail = run(self.api.message_detail("m-1", accountId="acc-1"))
        self.assertEqual(detail.status_code, 200)
        self.assertEqual(body(detail)["message"]["id"], "m-1")

    def test_message_detail_passes_load_images_flag(self) -> None:
        detail = run(self.api.message_detail("m-1", accountId="acc-1", loadImages=True))
        self.assertEqual(detail.status_code, 200)
        self.assertEqual(body(detail)["message"]["imagesLoaded"], True)
        self.assertEqual(
            self.service.calls[-1],
            ("get_message", ("acc-1", "m-1"), {"load_images": True}),
        )

    def test_summarize_route_returns_ai_summary(self) -> None:
        response = run(self.api.summarize_message("m-1", {"accountId": "acc-1"}))
        self.assertEqual(response.status_code, 200)
        payload = body(response)
        self.assertEqual(payload["messageId"], "m-1")
        self.assertEqual(payload["summary"]["tldr"], "Short summary.")
        self.assertIn(("summarize_message", ("acc-1", "m-1"), {}), self.service.calls)

        invalid = run(self.api.summarize_message("bad id", {"accountId": "acc-1"}))
        self.assertEqual(invalid.status_code, 400)

    def test_reply_draft_route_returns_draft(self) -> None:
        response = run(
            self.api.reply_draft(
                "m-1",
                {
                    "accountId": "acc-1",
                    "intent": "agree",
                    "tone": "friendly",
                    "length": "short",
                },
            )
        )
        self.assertEqual(response.status_code, 200)
        payload = body(response)
        self.assertEqual(payload["messageId"], "m-1")
        self.assertEqual(payload["draft"]["text"], "Draft reply text")
        self.assertEqual(payload["draft"]["intent"], "agree")
        self.assertIn(
            (
                "draft_reply",
                ("acc-1", "m-1"),
                {
                    "intent": "agree",
                    "tone": "friendly",
                    "length": "short",
                    "instruction": "",
                },
            ),
            self.service.calls,
        )

        invalid = run(self.api.reply_draft("bad id", {"accountId": "acc-1"}))
        self.assertEqual(invalid.status_code, 400)

    def test_reply_draft_route_maps_llm_errors(self) -> None:
        with patch.object(
            self.runtime,
            "draft_reply",
            side_effect=MailboxError(
                "llm_not_configured",
                "Hermes AI is not configured. Set up a model in Hermes first.",
                status_code=503,
            ),
        ):
            response = run(self.api.reply_draft("m-1", {"accountId": "acc-1"}))
        self.assertEqual(response.status_code, 503)
        self.assertEqual(body(response)["error"]["code"], "llm_not_configured")

    def test_summarize_thread_route_returns_summary(self) -> None:
        response = run(
            self.api.summarize_thread("th-1", {"accountId": "acc-1"})
        )
        self.assertEqual(response.status_code, 200)
        payload = body(response)
        self.assertEqual(payload["threadId"], "th-1")
        self.assertEqual(payload["summary"]["tldr"], "Thread summary.")
        self.assertEqual(payload["summary"]["pending"], "Awaiting a reply.")
        self.assertIn(
            ("summarize_thread", ("acc-1", "th-1"), {}),
            self.service.calls,
        )

        invalid = run(self.api.summarize_thread("bad id", {"accountId": "acc-1"}))
        self.assertEqual(invalid.status_code, 400)

    def test_summarize_thread_route_maps_llm_errors(self) -> None:
        with patch.object(
            self.runtime,
            "summarize_thread",
            side_effect=MailboxError(
                "llm_not_configured",
                "Hermes AI is not configured. Set up a model in Hermes first.",
                status_code=503,
            ),
        ):
            response = run(self.api.summarize_thread("th-1", {"accountId": "acc-1"}))
        self.assertEqual(response.status_code, 503)
        self.assertEqual(body(response)["error"]["code"], "llm_not_configured")

    def test_improve_draft_route_returns_improved_text(self) -> None:
        response = run(
            self.api.improve_draft({"text": "rough draft", "action": "shorten"})
        )
        self.assertEqual(response.status_code, 200)
        payload = body(response)
        self.assertEqual(payload["text"], "Improved draft text")
        self.assertEqual(payload["action"], "shorten")
        self.assertIn(
            ("improve_draft", ("rough draft",), {"action": "shorten", "tone": ""}),
            self.service.calls,
        )

        missing = run(self.api.improve_draft({"action": "rewrite"}))
        self.assertEqual(missing.status_code, 400)
        self.assertEqual(body(missing)["error"]["code"], "empty_content")

        invalid = run(self.api.improve_draft({"text": "draft", "action": "poetic"}))
        self.assertEqual(invalid.status_code, 400)
        self.assertEqual(body(invalid)["error"]["code"], "invalid_ai_request")

    def test_improve_draft_route_maps_llm_errors(self) -> None:
        with patch.object(
            self.runtime,
            "improve_draft",
            side_effect=MailboxError(
                "llm_not_configured",
                "Hermes AI is not configured. Set up a model in Hermes first.",
                status_code=503,
            ),
        ):
            response = run(self.api.improve_draft({"text": "draft", "action": "rewrite"}))
        self.assertEqual(response.status_code, 503)
        self.assertEqual(body(response)["error"]["code"], "llm_not_configured")

    def test_summarize_route_maps_llm_errors(self) -> None:
        with patch.object(
            self.runtime,
            "summarize_message",
            side_effect=MailboxError(
                "llm_not_configured",
                "Hermes AI is not configured. Set up a model in Hermes first.",
                status_code=503,
            ),
        ):
            response = run(self.api.summarize_message("m-1", {"accountId": "acc-1"}))
        self.assertEqual(response.status_code, 503)
        self.assertEqual(body(response)["error"]["code"], "llm_not_configured")

    def test_action_routes_call_service_with_validated_bodies(self) -> None:
        read = run(
            self.api.read_state(
                {"accountId": "acc-1", "messageIds": ["m-1"], "read": True}
            )
        )
        self.assertEqual(read.status_code, 200)
        self.assertIn(("set_read_state", ("acc-1", ["m-1"]), {"read": True}), self.service.calls)

        archive = run(
            self.api.archive(
                {"accountId": "acc-1", "messageIds": ["m-1"], "archive": False}
            )
        )
        self.assertEqual(archive.status_code, 200)
        self.assertIn(("archive_messages", ("acc-1", ["m-1"]), {"archive": False}), self.service.calls)

        trash = run(
            self.api.trash({"accountId": "acc-1", "messageIds": ["m-1"]})
        )
        self.assertEqual(trash.status_code, 200)
        self.assertIn(("move_to_trash", ("acc-1", ["m-1"]), {}), self.service.calls)

        restore = run(
            self.api.restore({"accountId": "acc-1", "messageIds": ["m-1"]})
        )
        self.assertEqual(restore.status_code, 200)
        self.assertIn(("restore_from_trash", ("acc-1", ["m-1"]), {}), self.service.calls)

    def test_compose_routes_call_service_with_idempotency(self) -> None:
        draft = run(
            self.api.save_draft(
                {
                    "accountId": "acc-1",
                    "toAddress": "friend@example.com",
                    "subject": "Draft",
                    "content": "Body",
                }
            )
        )
        self.assertEqual(draft.status_code, 200)
        self.assertEqual(body(draft)["draftId"], "draft-1")
        self.assertEqual(
            self.service.calls[-1],
            (
                "save_draft",
                ("acc-1",),
                {
                    "payload": {
                        "accountId": "acc-1",
                        "toAddress": "friend@example.com",
                        "subject": "Draft",
                        "content": "Body",
                    }
                },
            ),
        )

        send_payload = {
            "accountId": "acc-1",
            "fromAddress": "primary@example.com",
            "toAddress": "friend@example.com",
            "subject": "Hello",
            "content": "Body",
            "idempotencyKey": "mailbox-send-route-1",
        }
        sent = run(self.api.send_mail(send_payload))
        self.assertEqual(sent.status_code, 200)
        self.assertEqual(body(sent)["idempotencyKey"], "mailbox-send-route-1")
        self.assertEqual(
            self.service.calls[-1],
            (
                "send_mail",
                ("acc-1",),
                {"payload": send_payload, "idempotency_key": "mailbox-send-route-1"},
            ),
        )

        reply_payload = {
            "accountId": "acc-1",
            "toAddress": "avery@example.com",
            "content": "Thanks!",
            "idempotencyKey": "mailbox-reply-route-1",
        }
        replied = run(self.api.reply_to_message("m-1", reply_payload))
        self.assertEqual(replied.status_code, 200)
        self.assertEqual(
            self.service.calls[-1],
            (
                "reply_to_message",
                ("acc-1", "m-1"),
                {"payload": reply_payload, "idempotency_key": "mailbox-reply-route-1"},
            ),
        )

        forward_payload = {
            "accountId": "acc-1",
            "toAddress": "friend@example.com",
            "content": "FYI",
            "idempotencyKey": "mailbox-forward-route-1",
        }
        forwarded = run(self.api.forward_message("m-1", forward_payload))
        self.assertEqual(forwarded.status_code, 200)
        self.assertEqual(
            self.service.calls[-1],
            (
                "forward_message",
                ("acc-1", "m-1"),
                {"payload": forward_payload, "idempotency_key": "mailbox-forward-route-1"},
            ),
        )

        bad_id = run(self.api.reply_to_message("bad id", reply_payload))
        self.assertEqual(bad_id.status_code, 400)
        self.assertEqual(body(bad_id)["error"]["code"], "invalid_message_id")

    def test_validation_rejects_bad_bodies_and_status(self) -> None:
        bad_ids = run(self.api.read_state({"messageIds": [], "read": True}))
        self.assertEqual(bad_ids.status_code, 400)
        self.assertEqual(body(bad_ids)["error"]["code"], "invalid_message_ids")

        bad_bool = run(self.api.archive({"messageIds": ["m-1"], "archive": "yes"}))
        self.assertEqual(bad_bool.status_code, 400)
        self.assertEqual(body(bad_bool)["error"]["code"], "invalid_archive")

        bad_status = run(self.api.messages(status="flagged"))
        self.assertEqual(bad_status.status_code, 400)
        self.assertEqual(body(bad_status)["error"]["code"], "invalid_status")

    def test_service_errors_map_to_http_status_and_code(self) -> None:
        class ErrorService(FakeService):
            def list_accounts(self):
                raise MailboxError("reauth_required", "Reconnect Zoho Mail.", status_code=401)

        self.runtime.service = ErrorService()
        response = run(self.api.accounts())
        self.assertEqual(response.status_code, 401)
        self.assertEqual(body(response)["error"]["code"], "reauth_required")

    def test_context_unavailable_returns_503(self) -> None:
        self.runtime.service = None
        response = run(self.api.accounts())
        self.assertEqual(response.status_code, 503)
        self.assertEqual(body(response)["error"]["code"], "mailbox_context_unavailable")


if __name__ == "__main__":
    unittest.main()
