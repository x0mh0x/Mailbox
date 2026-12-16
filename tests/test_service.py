from __future__ import annotations

import importlib.util
import json
import sys
import unittest
from pathlib import Path

from core.contracts import (
    MAIL_SERVICE_NAME,
    MCP_SERVER_NAME,
    TOOL_EXECUTE,
    TOOL_GET_FEATURES,
    TOOL_LIST_PRODUCTS,
    TOOL_LIST_TOOLS,
    TOOL_MAIL_ARCHIVE_MAILS,
    TOOL_MAIL_FORWARD_MAIL,
    TOOL_MAIL_GET_MAIL,
    TOOL_MAIL_GET_MAIL_HTML,
    TOOL_MAIL_GET_MAIL_PLAIN_CONTENT,
    TOOL_MAIL_LIST_ACCOUNTS,
    TOOL_MAIL_LIST_FOLDERS,
    TOOL_MAIL_LIST_MAILS,
    TOOL_MAIL_MARK_READ,
    TOOL_MAIL_MARK_UNREAD,
    TOOL_MAIL_MOVE_MAILS,
    TOOL_MAIL_REPLY_TO_MAIL,
    TOOL_MAIL_RESTORE_FROM_TRASH,
    TOOL_MAIL_SAVE_MAIL_DRAFT,
    TOOL_MAIL_SEND_MAIL,
    TOOL_MAIL_UNARCHIVE_MAILS,
    TOOL_MAIL_UPLOAD_ATTACHMENT,
)
from core.errors import MailboxError
from core.idempotency import SEND_LEDGER
from core.service import MailboxService

PLUGIN_ROOT = Path(__file__).resolve().parents[1]

ACCOUNTS_DATA = {
    "primaryAccount": {
        "accountId": "acc-1",
        "emailAddress": "primary@example.com",
        "displayName": "Primary User",
        "isDefaultAccount": True,
        "accountType": "1",
    }
}

FOLDERS_DATA = {
    "folders": [
        {"folderId": "f-sent", "folderName": "Sent", "folderType": "Sent"},
        {"folderId": "f-trash", "folderName": "Trash", "folderType": "Trash"},
        {"folderId": "f-inbox", "folderName": "Inbox", "folderType": "Inbox"},
        {"folderId": "f-drafts", "folderName": "Drafts", "folderType": "Drafts"},
        {"folderId": "f-archive", "folderName": "Archive", "folderType": "Archive"},
    ]
}

MESSAGE_RAW = {
    "messageId": "m-1",
    "folderId": "f-inbox",
    "subject": "Roadmap &amp; notes",
    "summary": "<p>Thanks for joining.</p>",
    "fromAddress": "avery.stone@example.com",
    "sender": "avery.stone@example.com",
    "toAddress": "primary@example.com",
    "receivedTime": "1797424655617",
    "status": "0",
    "hasAttachment": "1",
    "hasInline": "0",
    "size": "2048",
}


def execute_envelope(inner_data, *, code=200, description="Success"):
    payload = {
        "headers": {"content-type": "application/json"},
        "status": "200 OK" if code < 400 else "400 Bad Request",
        "data": {
            "requestId": "req-1",
            "status": {"code": code, "description": description},
            "data": inner_data,
        },
    }
    return {"ok": True, "result": json.dumps(payload)}


class FakeCallMcp:
    def __init__(self, *, html_truncated: bool = False) -> None:
        self.calls: list[tuple[str, str, dict, float]] = []
        self.html_truncated = html_truncated

    def __call__(self, server, tool, arguments, *, timeout=30.0):
        self.calls.append((server, tool, dict(arguments), timeout))
        if tool != TOOL_EXECUTE:
            return {"ok": True, "result": {"tool": tool}}
        body = arguments.get("body") or {}
        name = body.get("tool_name")
        args = body.get("arguments") or {}
        if name == TOOL_MAIL_LIST_ACCOUNTS:
            return execute_envelope(ACCOUNTS_DATA)
        if name == TOOL_MAIL_LIST_FOLDERS:
            return execute_envelope(FOLDERS_DATA)
        if name == TOOL_MAIL_LIST_MAILS:
            return execute_envelope(
                {"messages": [MESSAGE_RAW], "nextPageToken": "next-token"}
            )
        if name == TOOL_MAIL_GET_MAIL:
            return execute_envelope(MESSAGE_RAW)
        if name == TOOL_MAIL_GET_MAIL_HTML:
            if self.html_truncated:
                return {"ok": True, "truncated": True, "result": "{partial"}
            return execute_envelope(
                {
                    "htmlContent": (
                        "<p>Hello <strong>team</strong></p>"
                        "<script>alert('x')</script>"
                        "<a href=\"https://example.com\" onclick=\"evil()\">Link</a>"
                        "<img src=\"https://tracker.example/pixel.png\">"
                    )
                }
            )
        if name == TOOL_MAIL_GET_MAIL_PLAIN_CONTENT:
            return execute_envelope({"plainContent": "Plain fallback body"})
        if name in {
            TOOL_MAIL_MARK_READ,
            TOOL_MAIL_MARK_UNREAD,
            TOOL_MAIL_ARCHIVE_MAILS,
            TOOL_MAIL_UNARCHIVE_MAILS,
            TOOL_MAIL_MOVE_MAILS,
            TOOL_MAIL_RESTORE_FROM_TRASH,
            TOOL_MAIL_SAVE_MAIL_DRAFT,
            TOOL_MAIL_SEND_MAIL,
            TOOL_MAIL_REPLY_TO_MAIL,
            TOOL_MAIL_FORWARD_MAIL,
        }:
            return execute_envelope({"success": True, "tool": name, "args": args})
        return {"ok": False, "error": f"unexpected tool {name}"}


class FakeCtx:
    def __init__(self, fake: FakeCallMcp | None = None) -> None:
        self.tools: dict[str, dict] = {}
        self.mcp = fake or FakeCallMcp()

    def register_tool(self, **kwargs):
        self.tools[kwargs["name"]] = kwargs

    def call_mcp(self, server, tool, arguments, *, timeout=30.0):
        return self.mcp(server, tool, arguments, timeout=timeout)


def load_plugin_module():
    module_name = "mailbox_under_test"
    spec = importlib.util.spec_from_file_location(
        module_name,
        PLUGIN_ROOT / "__init__.py",
        submodule_search_locations=[str(PLUGIN_ROOT)],
    )
    assert spec and spec.loader
    module = importlib.util.module_from_spec(spec)
    sys.modules[module_name] = module
    spec.loader.exec_module(module)
    return module


class MailboxServiceTests(unittest.TestCase):
    def setUp(self) -> None:
        SEND_LEDGER.reset()

    def tearDown(self) -> None:
        SEND_LEDGER.reset()

    def test_list_accounts_normalizes_primary_account(self) -> None:
        service = MailboxService(FakeCallMcp())
        accounts = service.list_accounts()
        self.assertEqual(len(accounts), 1)
        self.assertEqual(accounts[0]["accountId"], "acc-1")
        self.assertEqual(accounts[0]["email"], "primary@example.com")
        self.assertEqual(accounts[0]["displayName"], "Primary User")
        self.assertTrue(accounts[0]["isPrimary"])

    def test_list_folders_normalizes_and_sorts_folders(self) -> None:
        service = MailboxService(FakeCallMcp())
        folders = service.list_folders("acc-1")
        self.assertEqual(
            [folder["name"] for folder in folders],
            ["Inbox", "Drafts", "Sent", "Archive", "Trash"],
        )
        self.assertEqual(folders[0]["icon"], "inbox")
        self.assertEqual(folders[-1]["icon"], "trash")

    def test_list_messages_normalizes_summary_and_pagination(self) -> None:
        fake = FakeCallMcp()
        service = MailboxService(fake)
        result = service.list_messages(
            "acc-1",
            folder_id="f-inbox",
            limit=10,
            status="unread",
        )
        self.assertEqual(result["nextPageToken"], "next-token")
        message = result["messages"][0]
        self.assertEqual(message["id"], "m-1")
        self.assertEqual(message["subject"], "Roadmap & notes")
        self.assertEqual(message["snippet"], "Thanks for joining.")
        self.assertEqual(message["senderName"], "Avery Stone")
        self.assertTrue(message["unread"])
        self.assertTrue(message["hasAttachment"])
        self.assertEqual(message["receivedAt"], 1797424655617)
        self.assertEqual(
            fake.calls[0][2]["body"]["arguments"]["query_params"],
            {"limit": 10, "folderId": "f-inbox", "status": "unread"},
        )

    def test_get_message_sanitizes_html_and_strips_active_content(self) -> None:
        service = MailboxService(FakeCallMcp())
        message = service.get_message("acc-1", "m-1")
        self.assertEqual(message["bodyMode"], "html")
        self.assertNotIn("<script", message["bodyHtml"])
        self.assertNotIn("onclick", message["bodyHtml"])
        self.assertNotIn("<img", message["bodyHtml"])
        self.assertIn("<strong>team</strong>", message["bodyHtml"])
        self.assertIn('href="https://example.com"', message["bodyHtml"])
        self.assertEqual(message["blockedImageCount"], 1)
        self.assertIn("Hello team", message["bodyText"])

    def test_get_message_can_load_remote_images_on_request(self) -> None:
        service = MailboxService(FakeCallMcp())
        message = service.get_message("acc-1", "m-1", load_images=True)
        self.assertTrue(message["imagesLoaded"])
        self.assertEqual(message["blockedImageCount"], 0)
        self.assertIn("<img", message["bodyHtml"])
        self.assertIn('src="https://tracker.example/pixel.png"', message["bodyHtml"])
        self.assertIn('loading="lazy"', message["bodyHtml"])
        self.assertIn('referrerpolicy="no-referrer"', message["bodyHtml"])
        self.assertNotIn("<script", message["bodyHtml"])
        self.assertNotIn("onclick", message["bodyHtml"])

        default = service.get_message("acc-1", "m-1")
        self.assertFalse(default["imagesLoaded"])
        self.assertNotIn("<img", default["bodyHtml"])

    def test_get_message_falls_back_to_plain_text_when_html_is_truncated(self) -> None:
        service = MailboxService(FakeCallMcp(html_truncated=True))
        message = service.get_message("acc-1", "m-1")
        self.assertEqual(message["bodyMode"], "text")
        self.assertTrue(message["bodyTruncated"])
        self.assertEqual(message["bodyText"], "Plain fallback body")

    def test_phase2_actions_build_exact_execute_arguments(self) -> None:
        fake = FakeCallMcp()
        service = MailboxService(fake)

        service.set_read_state("acc-1", ["m-1"], read=False)
        service.archive_messages("acc-1", ["m-1"], archive=True)
        service.move_to_trash("acc-1", ["m-1"])
        service.restore_from_trash("acc-1", ["m-1"])

        executed = [c[2]["body"] for c in fake.calls if c[1] == TOOL_EXECUTE]
        by_name = {item["tool_name"]: item for item in executed}
        self.assertEqual(executed[0]["tool_name"], TOOL_MAIL_MARK_UNREAD)
        self.assertEqual(
            by_name[TOOL_MAIL_MARK_UNREAD]["arguments"],
            {"path_variables": {"accountId": "acc-1"}, "body": {"messageIds": ["m-1"]}},
        )
        self.assertIn(TOOL_MAIL_ARCHIVE_MAILS, by_name)
        self.assertIn(TOOL_MAIL_MOVE_MAILS, by_name)
        self.assertIn(TOOL_MAIL_RESTORE_FROM_TRASH, by_name)
        self.assertEqual(
            by_name[TOOL_MAIL_MOVE_MAILS]["arguments"]["body"],
            {"destinationFolderId": "f-trash", "messageIds": ["m-1"]},
        )

    def test_archive_false_uses_unarchive_tool(self) -> None:
        fake = FakeCallMcp()
        service = MailboxService(fake)
        service.archive_messages("acc-1", ["m-1"], archive=False)
        self.assertEqual(fake.calls[0][2]["body"]["tool_name"], TOOL_MAIL_UNARCHIVE_MAILS)

    def test_optional_upload_is_allowlisted_and_unknown_tools_stay_blocked(self) -> None:
        from core.contracts import ALLOWED_MAIL_TOOLS

        fake = FakeCallMcp()
        service = MailboxService(fake)
        self.assertIn(TOOL_MAIL_UPLOAD_ATTACHMENT, ALLOWED_MAIL_TOOLS)
        with self.assertRaises(ValueError):
            service.execute_mail_tool("ZohoMail_delete_account", {})
        self.assertEqual(fake.calls, [])

    def test_mcp_error_mapping(self) -> None:
        disconnected = MailboxService(
            lambda *a, **k: {"ok": False, "error": "MCP server 'zoho-mail' is not connected"}
        )
        with self.assertRaises(MailboxError) as ctx:
            disconnected.list_accounts()
        self.assertEqual(ctx.exception.code, "mcp_unavailable")
        self.assertEqual(ctx.exception.status_code, 503)

        reauth = MailboxService(
            lambda *a, **k: {"ok": False, "error": "MCP OAuth needs reauth (401)"}
        )
        with self.assertRaises(MailboxError) as ctx2:
            reauth.list_accounts()
        self.assertEqual(ctx2.exception.code, "reauth_required")
        self.assertEqual(ctx2.exception.status_code, 401)

        scope = MailboxService(
            lambda *a, **k: {
                "ok": False,
                "error": '{"data":{"result":[2,{"errorCode":"INVALID_OAUTHSCOPE","authFail":"true"}]}}',
            }
        )
        with self.assertRaises(MailboxError) as ctx3:
            scope.list_accounts()
        self.assertEqual(ctx3.exception.code, "oauth_scope_missing")
        self.assertEqual(ctx3.exception.status_code, 403)

    def test_zoho_http_error_status_is_mapped(self) -> None:
        service = MailboxService(
            lambda *a, **k: execute_envelope({}, code=400, description="Bad request")
        )
        with self.assertRaises(MailboxError) as ctx:
            service.list_accounts()
        self.assertEqual(ctx.exception.code, "zoho_error")

    def test_save_draft_builds_draft_body(self) -> None:
        fake = FakeCallMcp()
        service = MailboxService(fake)
        service.save_draft(
            "acc-1",
            {
                "fromAddress": "primary@example.com",
                "toAddress": "friend@example.com",
                "subject": "Draft subject",
                "content": "Draft body",
                "contentType": "plaintext",
                "includeSignature": True,
                "draftId": "draft-1",
            },
        )
        body = fake.calls[0][2]["body"]
        self.assertEqual(body["tool_name"], TOOL_MAIL_SAVE_MAIL_DRAFT)
        self.assertEqual(
            body["arguments"],
            {
                "path_variables": {"accountId": "acc-1"},
                "body": {
                    "fromAddress": "primary@example.com",
                    "toAddress": "friend@example.com",
                    "subject": "Draft subject",
                    "content": "Draft body",
                    "contentType": "plaintext",
                    "includeSignature": True,
                    "draftId": "draft-1",
                },
            },
        )

    def test_send_mail_builds_body_and_uses_application_message_id(self) -> None:
        fake = FakeCallMcp()
        service = MailboxService(fake)
        result = service.send_mail(
            "acc-1",
            {
                "fromAddress": "primary@example.com",
                "toAddress": "friend@example.com, second@example.com",
                "ccAddress": "cc@example.com",
                "bccAddress": "bcc@example.com",
                "subject": "Hello",
                "content": "Body",
                "contentType": "plaintext",
                "includeSignature": False,
            },
            "mailbox-send-key-1",
        )
        self.assertEqual(result["idempotencyKey"], "mailbox-send-key-1")
        self.assertFalse(result["replayed"])
        body = fake.calls[0][2]["body"]
        self.assertEqual(body["tool_name"], TOOL_MAIL_SEND_MAIL)
        self.assertEqual(
            body["arguments"]["body"],
            {
                "fromAddress": "primary@example.com",
                "toAddress": "friend@example.com, second@example.com",
                "ccAddress": "cc@example.com",
                "bccAddress": "bcc@example.com",
                "subject": "Hello",
                "content": "Body",
                "contentType": "plaintext",
                "includeSignature": False,
                "applicationMessageId": "mailbox-send-key-1",
            },
        )

    def test_duplicate_send_returns_cached_result_without_second_mcp_call(self) -> None:
        fake = FakeCallMcp()
        service = MailboxService(fake)
        payload = {
            "fromAddress": "primary@example.com",
            "toAddress": "friend@example.com",
            "subject": "Hello",
            "content": "Body",
        }
        first = service.send_mail("acc-1", payload, "mailbox-send-key-2")
        second = service.send_mail("acc-1", payload, "mailbox-send-key-2")
        self.assertFalse(first["replayed"])
        self.assertTrue(second["replayed"])
        self.assertEqual(first["result"], second["result"])
        self.assertEqual(len(fake.calls), 1)

    def test_concurrent_send_with_same_key_is_rejected(self) -> None:
        import threading
        import time

        entered = threading.Event()
        release = threading.Event()

        class BlockingFake(FakeCallMcp):
            def __call__(self, server, tool, arguments, *, timeout=30.0):
                if tool == TOOL_EXECUTE:
                    entered.set()
                    release.wait(5)
                return super().__call__(server, tool, arguments, timeout=timeout)

        fake = BlockingFake()
        service = MailboxService(fake)
        payload = {
            "fromAddress": "primary@example.com",
            "toAddress": "friend@example.com",
            "subject": "Hello",
            "content": "Body",
        }
        results: list[dict] = []
        worker = threading.Thread(
            target=lambda: results.append(
                service.send_mail("acc-1", payload, "mailbox-send-key-3")
            )
        )
        worker.start()
        self.assertTrue(entered.wait(3))
        with self.assertRaises(MailboxError) as ctx:
            service.send_mail("acc-1", payload, "mailbox-send-key-3")
        self.assertEqual(ctx.exception.code, "send_in_progress")
        release.set()
        worker.join(5)
        self.assertEqual(len(results), 1)
        replay = service.send_mail("acc-1", payload, "mailbox-send-key-3")
        self.assertTrue(replay["replayed"])
        self.assertEqual(len(fake.calls), 1)

    def test_uncertain_send_blocks_retry_and_does_not_resend(self) -> None:
        class TimeoutFake(FakeCallMcp):
            def __call__(self, server, tool, arguments, *, timeout=30.0):
                self.calls.append((server, tool, dict(arguments), timeout))
                if tool == TOOL_EXECUTE:
                    raise MailboxError("timeout", "Zoho timed out", status_code=504)
                return super().__call__(server, tool, arguments, timeout=timeout)

        fake = TimeoutFake()
        service = MailboxService(fake)
        payload = {
            "fromAddress": "primary@example.com",
            "toAddress": "friend@example.com",
            "subject": "Hello",
            "content": "Body",
        }
        with self.assertRaises(MailboxError) as ctx:
            service.send_mail("acc-1", payload, "mailbox-send-key-4")
        self.assertEqual(ctx.exception.code, "send_outcome_uncertain")
        with self.assertRaises(MailboxError) as retry:
            service.send_mail("acc-1", payload, "mailbox-send-key-4")
        self.assertEqual(retry.exception.code, "send_outcome_uncertain")
        self.assertEqual(len(fake.calls), 1)

    def test_definite_send_failure_can_be_retried(self) -> None:
        class FailOnceFake(FakeCallMcp):
            def __init__(self) -> None:
                super().__init__()
                self.failed = False

            def __call__(self, server, tool, arguments, *, timeout=30.0):
                if tool == TOOL_EXECUTE and not self.failed:
                    self.failed = True
                    self.calls.append((server, tool, dict(arguments), timeout))
                    raise MailboxError("reauth_required", "Reconnect", status_code=401)
                return super().__call__(server, tool, arguments, timeout=timeout)

        fake = FailOnceFake()
        service = MailboxService(fake)
        payload = {
            "fromAddress": "primary@example.com",
            "toAddress": "friend@example.com",
            "subject": "Hello",
            "content": "Body",
        }
        with self.assertRaises(MailboxError) as ctx:
            service.send_mail("acc-1", payload, "mailbox-send-key-5")
        self.assertEqual(ctx.exception.code, "reauth_required")
        result = service.send_mail("acc-1", payload, "mailbox-send-key-5")
        self.assertFalse(result["replayed"])
        self.assertEqual(len(fake.calls), 2)

    def test_reply_and_forward_build_original_content_fields(self) -> None:
        fake = FakeCallMcp()
        service = MailboxService(fake)
        service.reply_to_message(
            "acc-1",
            "m-1",
            {
                "toAddress": "avery@example.com",
                "content": "Thanks!",
                "includeOriginalContent": True,
                "includeSignature": True,
            },
            "mailbox-reply-key-1",
        )
        service.forward_message(
            "acc-1",
            "m-1",
            {
                "toAddress": "friend@example.com",
                "content": "FYI",
                "includeOriginalContent": False,
            },
            "mailbox-forward-key-1",
        )
        reply_body = fake.calls[0][2]["body"]
        forward_body = fake.calls[1][2]["body"]
        self.assertEqual(reply_body["tool_name"], TOOL_MAIL_REPLY_TO_MAIL)
        self.assertEqual(
            reply_body["arguments"]["path_variables"],
            {"accountId": "acc-1", "messageId": "m-1"},
        )
        self.assertTrue(reply_body["arguments"]["body"]["includeOriginalContent"])
        self.assertEqual(
            reply_body["arguments"]["body"]["applicationMessageId"],
            "mailbox-reply-key-1",
        )
        self.assertEqual(forward_body["tool_name"], TOOL_MAIL_FORWARD_MAIL)
        self.assertFalse(forward_body["arguments"]["body"]["includeOriginalContent"])
        self.assertEqual(
            forward_body["arguments"]["body"]["applicationMessageId"],
            "mailbox-forward-key-1",
        )

    def test_compose_validation_rejects_bad_payloads(self) -> None:
        service = MailboxService(FakeCallMcp())
        base = {
            "fromAddress": "primary@example.com",
            "toAddress": "friend@example.com",
            "subject": "Hello",
            "content": "Body",
        }
        with self.assertRaises(MailboxError) as bad_recipient:
            service.send_mail(
                "acc-1",
                {**base, "toAddress": "not-an-email"},
                "mailbox-invalid-key-1",
            )
        self.assertEqual(bad_recipient.exception.code, "invalid_recipient")

        with self.assertRaises(MailboxError) as missing_subject:
            service.send_mail(
                "acc-1",
                {**base, "subject": ""},
                "mailbox-invalid-key-2",
            )
        self.assertEqual(missing_subject.exception.code, "missing_subject")

        with self.assertRaises(MailboxError) as bad_key:
            service.send_mail("acc-1", base, "bad key!")
        self.assertEqual(bad_key.exception.code, "invalid_idempotency_key")

        with self.assertRaises(MailboxError) as bad_type:
            service.save_draft("acc-1", {**base, "contentType": "markdown"})
        self.assertEqual(bad_type.exception.code, "invalid_content_type")

    def test_discover_runs_gateway_workflow_and_filters(self) -> None:
        class DiscoveryFake(FakeCallMcp):
            def __call__(self, server, tool, arguments, *, timeout=30.0):
                self.calls.append((server, tool, dict(arguments), timeout))
                if tool == TOOL_LIST_TOOLS:
                    payload = {
                        "tools": [
                            {"name": "ZohoMail_listAccounts"},
                            {"name": "ZohoMail_listFolders"},
                            {"name": "ZohoMail_sendEmail"},
                        ]
                    }
                    return {
                        "ok": True,
                        "result": json.dumps(payload),
                        "structuredContent": {"data": payload},
                    }
                return {"ok": True, "result": {"tool": tool}}

        fake = DiscoveryFake()
        service = MailboxService(fake)
        result = service.discover(filter_text="folder")
        self.assertEqual(result["tool_names"], ["ZohoMail_listFolders"])
        self.assertEqual(
            [c[1] for c in fake.calls],
            [TOOL_LIST_PRODUCTS, TOOL_GET_FEATURES, *([TOOL_LIST_TOOLS] * 4)],
        )

    def test_unlisted_meta_tool_is_rejected_before_mcp_call(self) -> None:
        fake = FakeCallMcp()
        service = MailboxService(fake)
        with self.assertRaises(ValueError):
            service.call_tool("sendEmail", {})
        self.assertEqual(fake.calls, [])

    def test_non_dict_mcp_result_is_rejected(self) -> None:
        service = MailboxService(lambda *a, **k: "not-a-dict")
        with self.assertRaises(TypeError):
            service.call_tool(TOOL_LIST_PRODUCTS, {})

    def test_probe_returns_normalized_accounts_and_folders(self) -> None:
        service = MailboxService(FakeCallMcp())
        result = service.probe()
        self.assertTrue(result["ok"])
        self.assertEqual(result["server"], MCP_SERVER_NAME)
        self.assertEqual(result["service_name"], MAIL_SERVICE_NAME)
        self.assertEqual(result["accounts"][0]["accountId"], "acc-1")
        self.assertEqual(result["folders"][0]["name"], "Inbox")


class PluginRegistrationTests(unittest.TestCase):
    def test_registers_phase2_agent_tools(self) -> None:
        plugin = load_plugin_module()
        ctx = FakeCtx()
        plugin.register(ctx)
        self.assertEqual(
            set(ctx.tools),
            {
                "mailbox_probe",
                "mailbox_status",
                "mailbox_list_folders",
                "mailbox_list_messages",
                "mailbox_get_message",
            },
        )

    def test_agent_tool_handlers_return_live_dto_shapes(self) -> None:
        plugin = load_plugin_module()
        ctx = FakeCtx()
        plugin.register(ctx)

        status = json.loads(ctx.tools["mailbox_status"]["handler"]({}))
        self.assertTrue(status["ok"])
        self.assertEqual(status["accounts"][0]["accountId"], "acc-1")

        folders = json.loads(ctx.tools["mailbox_list_folders"]["handler"]({}))
        self.assertTrue(folders["ok"])
        self.assertEqual(folders["folders"][0]["name"], "Inbox")

        messages = json.loads(
            ctx.tools["mailbox_list_messages"]["handler"]({"folderId": "f-inbox"})
        )
        self.assertTrue(messages["ok"])
        self.assertEqual(messages["messages"][0]["id"], "m-1")

        detail = json.loads(
            ctx.tools["mailbox_get_message"]["handler"]({"messageId": "m-1"})
        )
        self.assertTrue(detail["ok"])
        self.assertEqual(detail["message"]["bodyMode"], "html")
        self.assertEqual(detail["message"]["bodyHtml"], "")

    def test_backend_runtime_bridge_sees_registered_context(self) -> None:
        plugin = load_plugin_module()
        ctx = FakeCtx()
        plugin.register(ctx)
        runtime = sys.modules["mailbox_under_test.core.runtime"]
        self.assertTrue(runtime.has_context())
        result = runtime.get_service().probe()
        self.assertTrue(result["ok"])


if __name__ == "__main__":
    unittest.main()
