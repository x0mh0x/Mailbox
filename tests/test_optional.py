from __future__ import annotations

import base64
import json
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

from core.attachments import is_blocked_attachment_name, validate_save_destination
from core.compose import build_compose_body, validate_compose_payload
from core.contracts import (
    TOOL_EXECUTE,
    TOOL_MAIL_BUILD_ADDRESS_SEARCH_QUERY,
    TOOL_MAIL_BUILD_ATTACHMENT_SEARCH_QUERY,
    TOOL_MAIL_BUILD_CONTENT_SEARCH_QUERY,
    TOOL_MAIL_BUILD_META_SEARCH_QUERY,
    TOOL_MAIL_COMBINE_SEARCH_QUERIES,
    TOOL_MAIL_GET_ATTACHMENT,
    TOOL_MAIL_GET_CONVERSATION_INFO,
    TOOL_MAIL_GET_CONVERSATION_MAILS,
    TOOL_MAIL_LIST_ATTACHMENTS,
    TOOL_MAIL_MARK_THREADS_READ,
    TOOL_MAIL_MARK_THREAD_UNREAD,
    TOOL_MAIL_SEARCH_ADVANCED,
    TOOL_MAIL_SEND_MAIL,
    TOOL_MAIL_UPLOAD_ATTACHMENT,
)
from core.errors import MailboxError
from core.idempotency import SEND_LEDGER
from core.normalize import decode_search_cursor
from core.sanitize import sanitize_html_with_meta
from core.service import MailboxService

from tests.test_service import execute_envelope

SEARCH_RESULTS = [
    {
        "summary": "This is a <b>test</b> message",
        "flag": "0",
        "subject": "Hermes Mailbox Phase 3 test",
        "receivedtime": "8:12 AM",
        "foldername": "Sent",
        "messageId": "m-search-1",
        "from": "owner@example.com",
        "to": "&lt;recipient@example.com&gt;",
        "priority": "Normal",
        "folderid": "f-sent",
    },
    {
        "lastIndexedTime": "1797426770417",
        "hasMoreResults": "true",
        "lastMessageId": "m-search-1",
    },
]

CONVERSATION_INFO = {
    "threadSummary": "test",
    "threadSubject": "test",
    "entireThreadUnread": "true",
    "threadCount": "3",
    "threadImportantFlag": "false",
    "threadInfoFlag": "false",
    "threadHasAttachment": "1",
    "entireThreadFlagged": "false",
    "threadStatus": "1",
    "threadUnreadCount": "2",
    "threadSender": "Me... friend@example.com",
    "threadSenderAddress": "owner@example.com",
}

THREAD_MESSAGE_RAW = {
    "messageId": "m-thread-1",
    "threadId": "th-1",
    "folderId": "f-inbox",
    "subject": "Re: test",
    "summary": "thread reply",
    "fromAddress": "owner@example.com",
    "toAddress": "friend@example.com",
    "receivedTime": "1796907900864",
    "status": "0",
    "hasAttachment": "0",
    "size": "12",
}


class OptionalFakeMcp:
    def __init__(self, *, truncated_attachment: bool = False) -> None:
        self.calls: list[tuple[str, str, dict, float]] = []
        self.truncated_attachment = truncated_attachment

    def __call__(self, server, tool, arguments, *, timeout=30.0):
        self.calls.append((server, tool, dict(arguments), timeout))
        if tool != TOOL_EXECUTE:
            return {"ok": True, "result": {"tool": tool}}
        body = arguments.get("body") or {}
        name = body.get("tool_name")
        args = body.get("arguments") or {}
        if name == TOOL_MAIL_BUILD_CONTENT_SEARCH_QUERY:
            qp = args.get("query_params", {})
            if qp.get("subject") and qp.get("emailcontent"):
                return execute_envelope({"query": "(SUBJECT=( test ) || CONTENT=( test ))"})
            return execute_envelope({"query": "SUBJECT=( test )"})
        if name == TOOL_MAIL_BUILD_ADDRESS_SEARCH_QUERY:
            return execute_envelope({"query": f"FROM=( {args['query_params']['from']} )"})
        if name == TOOL_MAIL_BUILD_META_SEARCH_QUERY:
            qp = args.get("query_params", {})
            parts: list[str] = []
            if qp.get("between"):
                parts.append(f"RECEIVEDTIME=( {qp['between']} )")
            if qp.get("folderid"):
                parts.append(f"FOLDER=( {qp['folderid']} )")
            if qp.get("unread"):
                parts.append("STATUS=( 0 )")
            query = " && ".join(parts)
            if len(parts) > 1:
                query = f"({query})"
            return execute_envelope({"query": query})
        if name == TOOL_MAIL_BUILD_ATTACHMENT_SEARCH_QUERY:
            return execute_envelope({"query": "HASATTACH=( true )"})
        if name == TOOL_MAIL_COMBINE_SEARCH_QUERIES:
            qp = args["query_params"]
            return execute_envelope(
                {"query": f"({qp['query1']} {qp['operator']} {qp['query2']})"}
            )
        if name == TOOL_MAIL_SEARCH_ADVANCED:
            return execute_envelope(SEARCH_RESULTS)
        if name == TOOL_MAIL_GET_CONVERSATION_INFO:
            return execute_envelope(CONVERSATION_INFO)
        if name == TOOL_MAIL_GET_CONVERSATION_MAILS:
            return execute_envelope({"messages": [THREAD_MESSAGE_RAW]})
        if name in {TOOL_MAIL_MARK_THREADS_READ, TOOL_MAIL_MARK_THREAD_UNREAD}:
            return execute_envelope({"success": True, "tool": name, "args": args})
        if name == TOOL_MAIL_LIST_ATTACHMENTS:
            return execute_envelope(
                {
                    "message": {
                        "attachments": [
                            {
                                "attachmentSize": 687,
                                "attachmentName": "report.txt",
                                "attachmentId": "att-1",
                            }
                        ],
                        "messageId": "m-1",
                    }
                }
            )
        if name == TOOL_MAIL_GET_ATTACHMENT:
            if self.truncated_attachment:
                return {"ok": True, "truncated": True, "result": "{partial"}
            return execute_envelope(
                {
                    "fileName": "report.txt",
                    "size": 5,
                    "content": base64.b64encode(b"hello").decode("ascii"),
                }
            )
        if name == TOOL_MAIL_UPLOAD_ATTACHMENT:
            item = args["body"]["attachments"][0]
            raw = base64.b64decode(item["content"])
            return execute_envelope(
                {
                    "attachments": [
                        {
                            "storeName": "0",
                            "attachmentPath": "/tmp/zoho-upload",
                            "attachmentName": item["fileName"],
                            "attachmentSize": len(raw),
                            "fileId": f"/tmp/zoho-upload/{item['fileName']}",
                        }
                    ]
                }
            )
        if name in {TOOL_MAIL_SEND_MAIL}:
            return execute_envelope({"success": True})
        return {"ok": False, "error": f"unexpected tool {name}"}

    def executed(self) -> list[dict]:
        return [c[2]["body"] for c in self.calls if c[1] == TOOL_EXECUTE]


class SearchServiceTests(unittest.TestCase):
    def test_build_search_query_combines_all_filters(self) -> None:
        fake = OptionalFakeMcp()
        service = MailboxService(fake)
        query = service.build_search_query(
            "acc-1",
            {
                "text": "test",
                "from": "avery",
                "date_from": "2026-12-01",
                "date_to": "2026-12-16",
                "folder_id": "f-inbox",
                "status": "unread",
                "has_attachment": True,
            },
        )
        self.assertIn("SUBJECT=( test ) || CONTENT=( test )", query)
        self.assertIn("FROM=( avery )", query)
        self.assertIn("RECEIVEDTIME=( 01-Dec-2026,16-Dec-2026 )", query)
        self.assertIn("FOLDER=( f-inbox )", query)
        self.assertIn("STATUS=( 0 )", query)
        self.assertIn("HASATTACH=( true )", query)

        executed = fake.executed()
        names = [item["tool_name"] for item in executed]
        self.assertEqual(
            names[:6],
            [
                TOOL_MAIL_BUILD_CONTENT_SEARCH_QUERY,
                TOOL_MAIL_BUILD_ADDRESS_SEARCH_QUERY,
                TOOL_MAIL_BUILD_META_SEARCH_QUERY,
                TOOL_MAIL_BUILD_META_SEARCH_QUERY,
                TOOL_MAIL_BUILD_META_SEARCH_QUERY,
                TOOL_MAIL_BUILD_ATTACHMENT_SEARCH_QUERY,
            ],
        )
        self.assertEqual(names[6:], [TOOL_MAIL_COMBINE_SEARCH_QUERIES] * 5)
        content_args = executed[0]["arguments"]["query_params"]
        self.assertEqual(content_args["operator"], "OR")
        self.assertEqual(content_args["subject"], "test")
        self.assertEqual(content_args["emailcontent"], "test")
        date_args = executed[2]["arguments"]["query_params"]
        self.assertEqual(date_args["between"], "01-Dec-2026,16-Dec-2026")

    def test_build_search_query_read_status_uses_verified_query(self) -> None:
        fake = OptionalFakeMcp()
        service = MailboxService(fake)
        query = service.build_search_query("acc-1", {"status": "read"})
        self.assertEqual(query, "STATUS=( 1 )")
        self.assertEqual(fake.executed(), [])

    def test_build_search_query_returns_empty_without_filters(self) -> None:
        service = MailboxService(OptionalFakeMcp())
        self.assertEqual(service.build_search_query("acc-1", {}), "")

    def test_build_search_query_rejects_bad_date_and_status(self) -> None:
        service = MailboxService(OptionalFakeMcp())
        with self.assertRaises(MailboxError) as bad_date:
            service.build_search_query("acc-1", {"date_from": "16/12/2026"})
        self.assertEqual(bad_date.exception.code, "invalid_search_date")
        with self.assertRaises(MailboxError) as bad_status:
            service.build_search_query("acc-1", {"status": "flagged"})
        self.assertEqual(bad_status.exception.code, "invalid_search_status")

    def test_search_messages_normalizes_results_and_paginates(self) -> None:
        fake = OptionalFakeMcp()
        service = MailboxService(fake)
        result = service.search_messages(
            "acc-1",
            {"text": "test"},
            limit=50,
            user_query="test emails",
        )
        self.assertEqual(len(result["messages"]), 1)
        message = result["messages"][0]
        self.assertEqual(message["id"], "m-search-1")
        self.assertEqual(message["folderName"], "Sent")
        self.assertEqual(message["receivedLabel"], "8:12 AM")
        self.assertEqual(message["snippet"], "This is a test message")
        self.assertEqual(message["senderName"], "Owner")
        self.assertTrue(result["nextPageToken"])

        cursor = decode_search_cursor(result["nextPageToken"])
        self.assertEqual(cursor["lastIndexedTime"], "1797426770417")
        self.assertEqual(cursor["lastMessageId"], "m-search-1")

        search_call = fake.executed()[-1]
        self.assertEqual(search_call["tool_name"], TOOL_MAIL_SEARCH_ADVANCED)
        params = search_call["arguments"]["query_params"]
        self.assertEqual(params["limit"], 25)
        self.assertEqual(params["userQuery"], "test emails")
        self.assertEqual(params["mcpquery"], "(SUBJECT=( test ) || CONTENT=( test ))")

        service.search_messages(
            "acc-1",
            {"text": "test"},
            page_token=result["nextPageToken"],
        )
        paged = fake.executed()[-1]["arguments"]["query_params"]
        self.assertEqual(paged["lastIndexedTime"], "1797426770417")
        self.assertEqual(paged["lastMessageId"], "m-search-1")
        self.assertEqual(paged["userQuery"], 'Emails subject or body contains "test"')

    def test_search_messages_requires_a_filter(self) -> None:
        service = MailboxService(OptionalFakeMcp())
        with self.assertRaises(MailboxError) as ctx:
            service.search_messages("acc-1", {})
        self.assertEqual(ctx.exception.code, "empty_search")
        self.assertEqual(ctx.exception.status_code, 400)

    def test_search_messages_rejects_bad_cursor(self) -> None:
        service = MailboxService(OptionalFakeMcp())
        with self.assertRaises(MailboxError) as ctx:
            service.search_messages("acc-1", {"text": "test"}, page_token="not-a-cursor")
        self.assertEqual(ctx.exception.code, "invalid_page_token")


class ConversationServiceTests(unittest.TestCase):
    def test_get_conversation_normalizes_info_and_messages(self) -> None:
        fake = OptionalFakeMcp()
        service = MailboxService(fake)
        result = service.get_conversation("acc-1", "th-1")
        self.assertEqual(result["threadId"], "th-1")
        info = result["info"]
        self.assertEqual(info["subject"], "test")
        self.assertEqual(info["count"], 3)
        self.assertEqual(info["unreadCount"], 2)
        self.assertTrue(info["unread"])
        self.assertTrue(info["hasAttachment"])
        self.assertEqual(len(result["messages"]), 1)
        self.assertEqual(result["messages"][0]["id"], "m-thread-1")
        self.assertEqual(result["messages"][0]["threadId"], "th-1")

        executed = fake.executed()
        self.assertEqual(executed[0]["tool_name"], TOOL_MAIL_GET_CONVERSATION_INFO)
        self.assertEqual(
            executed[0]["arguments"]["path_variables"],
            {"accountId": "acc-1", "threadId": "th-1"},
        )
        self.assertEqual(executed[1]["tool_name"], TOOL_MAIL_GET_CONVERSATION_MAILS)
        self.assertEqual(executed[1]["arguments"]["query_params"], {"limit": 50})

    def test_get_conversation_rejects_empty_thread(self) -> None:
        service = MailboxService(OptionalFakeMcp())
        with self.assertRaises(MailboxError) as ctx:
            service.get_conversation("acc-1", " ")
        self.assertEqual(ctx.exception.code, "invalid_thread_id")

    def test_set_thread_read_state_uses_tool_specific_account_keys(self) -> None:
        fake = OptionalFakeMcp()
        service = MailboxService(fake)
        service.set_thread_read_state("acc-1", ["th-1", "th-2"], read=True)
        service.set_thread_read_state("acc-1", ["th-1"], read=False)
        executed = fake.executed()
        self.assertEqual(executed[0]["tool_name"], TOOL_MAIL_MARK_THREADS_READ)
        self.assertEqual(
            executed[0]["arguments"],
            {
                "path_variables": {"accountIdToMarkThread": "acc-1"},
                "body": {"mode": "markAsRead", "threadId": ["th-1", "th-2"]},
            },
        )
        self.assertEqual(executed[1]["tool_name"], TOOL_MAIL_MARK_THREAD_UNREAD)
        self.assertEqual(
            executed[1]["arguments"],
            {
                "path_variables": {"accountIdToMarkThreadUnread": "acc-1"},
                "body": {"mode": "markAsUnread", "threadId": ["th-1"]},
            },
        )

    def test_set_thread_read_state_requires_ids(self) -> None:
        service = MailboxService(OptionalFakeMcp())
        with self.assertRaises(MailboxError) as ctx:
            service.set_thread_read_state("acc-1", [], read=True)
        self.assertEqual(ctx.exception.code, "invalid_thread_ids")


class AttachmentServiceTests(unittest.TestCase):
    def test_list_attachments_normalizes_metadata(self) -> None:
        service = MailboxService(OptionalFakeMcp())
        attachments = service.list_attachments("acc-1", "m-1")
        self.assertEqual(
            attachments,
            [{"id": "att-1", "name": "report.txt", "size": 687, "inline": False}],
        )

    def test_download_attachment_decodes_base64(self) -> None:
        fake = OptionalFakeMcp()
        service = MailboxService(fake)
        result = service.download_attachment("acc-1", "m-1", "att-1")
        self.assertEqual(result["fileName"], "report.txt")
        self.assertEqual(result["bytes"], b"hello")
        self.assertEqual(result["size"], 5)
        executed = fake.executed()[0]
        self.assertEqual(executed["tool_name"], TOOL_MAIL_GET_ATTACHMENT)
        self.assertEqual(
            executed["arguments"],
            {
                "path_variables": {
                    "accountId": "acc-1",
                    "messageId": "m-1",
                    "attachmentId": "att-1",
                },
                "headers": {"Accept": "application/json"},
            },
        )

    def test_download_attachment_maps_truncation_to_too_large(self) -> None:
        service = MailboxService(OptionalFakeMcp(truncated_attachment=True))
        with self.assertRaises(MailboxError) as ctx:
            service.download_attachment("acc-1", "m-1", "att-1")
        self.assertEqual(ctx.exception.code, "attachment_too_large")
        self.assertEqual(ctx.exception.status_code, 413)

    def test_save_attachment_writes_user_chosen_file(self) -> None:
        service = MailboxService(OptionalFakeMcp())
        with tempfile.TemporaryDirectory() as tmp:
            target = Path(tmp) / "saved-report.txt"
            result = service.save_attachment("acc-1", "m-1", "att-1", str(target))
            self.assertEqual(target.read_bytes(), b"hello")
            self.assertEqual(result["path"], str(target.resolve()))
            self.assertEqual(result["fileName"], "report.txt")
            self.assertEqual(result["size"], 5)

    def test_save_destination_refuses_hermes_home_and_missing_folder(self) -> None:
        with self.assertRaises(MailboxError) as ctx:
            validate_save_destination(str(Path.home() / ".hermes" / "escape.txt"))
        self.assertEqual(ctx.exception.code, "invalid_save_path")
        with self.assertRaises(MailboxError):
            validate_save_destination("/definitely/not/a/real/folder/out.txt")
        with self.assertRaises(MailboxError):
            validate_save_destination("relative.txt")

    def test_upload_attachment_validates_and_sends_base64(self) -> None:
        fake = OptionalFakeMcp()
        service = MailboxService(fake)
        with tempfile.TemporaryDirectory() as tmp:
            source = Path(tmp) / "note.txt"
            source.write_bytes(b"hello")
            result = service.upload_attachment("acc-1", str(source))
        self.assertEqual(result["fileName"], "note.txt")
        self.assertEqual(result["size"], 5)
        self.assertEqual(result["reference"]["fileId"], "/tmp/zoho-upload/note.txt")
        executed = fake.executed()[0]
        self.assertEqual(executed["tool_name"], TOOL_MAIL_UPLOAD_ATTACHMENT)
        sent = executed["arguments"]["body"]["attachments"][0]
        self.assertEqual(sent["fileName"], "note.txt")
        self.assertEqual(base64.b64decode(sent["content"]), b"hello")

    def test_upload_attachment_blocks_executables_and_oversize(self) -> None:
        self.assertTrue(is_blocked_attachment_name("setup.exe"))
        self.assertTrue(is_blocked_attachment_name("script.SH"))
        self.assertTrue(is_blocked_attachment_name("invoice.pdf.js"))
        self.assertFalse(is_blocked_attachment_name("invoice.pdf"))
        service = MailboxService(OptionalFakeMcp())
        with tempfile.TemporaryDirectory() as tmp:
            exe = Path(tmp) / "setup.exe"
            exe.write_bytes(b"MZ")
            with self.assertRaises(MailboxError) as blocked:
                service.upload_attachment("acc-1", str(exe))
            self.assertEqual(blocked.exception.code, "attachment_blocked_type")

            big = Path(tmp) / "big.txt"
            big.write_bytes(b"12345")
            with patch("core.attachments.MAX_ATTACHMENT_BYTES", 4):
                with self.assertRaises(MailboxError) as too_large:
                    service.upload_attachment("acc-1", str(big))
            self.assertEqual(too_large.exception.code, "attachment_too_large")

    def test_upload_attachment_requires_existing_file(self) -> None:
        service = MailboxService(OptionalFakeMcp())
        with self.assertRaises(MailboxError) as missing:
            service.upload_attachment("acc-1", "/definitely/missing/file.txt")
        self.assertEqual(missing.exception.code, "attachment_not_found")


class SanitizeImageTests(unittest.TestCase):
    def test_remote_images_are_blocked_by_default(self) -> None:
        html, blocked = sanitize_html_with_meta(
            '<p>Hello</p><img src="https://example.com/a.png" alt="A">'
        )
        self.assertEqual(html, "<p>Hello</p>")
        self.assertEqual(blocked, 1)

    def test_allow_images_keeps_only_safe_remote_sources(self) -> None:
        raw = (
            '<p>Hi</p>'
            '<img src="https://example.com/a.png" alt="Chart" width="320" height="200" '
            'onerror="evil()" style="border:0">'
            '<img src="http://cdn.example.com/b.jpg">'
            '<img src="javascript:alert(1)">'
            '<img src="data:image/png;base64,AAAA">'
            '<img>'
        )
        html, blocked = sanitize_html_with_meta(raw, allow_images=True)
        self.assertIn('<img src="https://example.com/a.png" alt="Chart" width="320" height="200" loading="lazy" referrerpolicy="no-referrer" decoding="async">', html)
        self.assertIn('<img src="http://cdn.example.com/b.jpg" loading="lazy" referrerpolicy="no-referrer" decoding="async">', html)
        self.assertNotIn("javascript:", html)
        self.assertNotIn("data:image", html)
        self.assertNotIn("onerror", html)
        self.assertNotIn("style=", html)
        self.assertEqual(blocked, 3)


class ComposeAttachmentTests(unittest.TestCase):
    def setUp(self) -> None:
        SEND_LEDGER.reset()

    def tearDown(self) -> None:
        SEND_LEDGER.reset()

    def test_compose_payload_passes_attachment_references(self) -> None:
        payload = {
            "fromAddress": "primary@example.com",
            "toAddress": "friend@example.com",
            "subject": "With attachment",
            "content": "Body",
            "attachments": [
                {
                    "storeName": "0",
                    "attachmentPath": "/tmp/upload",
                    "attachmentName": "note.txt",
                    "attachmentSize": 5,
                    "fileId": "/tmp/upload/note.txt",
                }
            ],
        }
        validated = validate_compose_payload(payload, mode="send")
        body = build_compose_body(validated, idempotency_key="mailbox-attach-1")
        self.assertEqual(body["attachments"][0]["fileId"], "/tmp/upload/note.txt")
        self.assertEqual(body["attachments"][0]["attachmentSize"], 5)

    def test_compose_rejects_invalid_attachment_lists(self) -> None:
        base = {
            "fromAddress": "primary@example.com",
            "toAddress": "friend@example.com",
            "subject": "Bad",
            "content": "Body",
        }
        for bad in ("nope", [{}], [{"attachmentSize": "abc"}], ["x"]):
            with self.assertRaises(MailboxError) as ctx:
                validate_compose_payload({**base, "attachments": bad}, mode="send")
            self.assertIn(
                ctx.exception.code,
                {"invalid_attachments", "too_many_attachments"},
            )

    def test_compose_limits_attachment_count(self) -> None:
        base = {
            "fromAddress": "primary@example.com",
            "toAddress": "friend@example.com",
            "subject": "Many",
            "content": "Body",
            "attachments": [{"fileId": f"f-{i}"} for i in range(11)],
        }
        with self.assertRaises(MailboxError) as ctx:
            validate_compose_payload(base, mode="send")
        self.assertEqual(ctx.exception.code, "too_many_attachments")


if __name__ == "__main__":
    unittest.main()
