from __future__ import annotations

import asyncio
import importlib.util
import json
import unittest
from pathlib import Path
from unittest.mock import patch

from core.contracts import TOOL_EXECUTE, TOOL_MAIL_LIST_FOLDERS, TOOL_MAIL_LIST_MAILS
from core.normalize import normalize_accounts
from core.service import MailboxService

PLUGIN_ROOT = Path(__file__).resolve().parents[1]


def execute_envelope(inner_data):
    return {
        "ok": True,
        "result": json.dumps(
            {
                "headers": {"content-type": "application/json"},
                "status": "200 OK",
                "data": {
                    "requestId": "req-1",
                    "status": {"code": 200, "description": "Success"},
                    "data": inner_data,
                },
            }
        ),
    }


class ContactMcp:
    def __init__(self) -> None:
        self.calls: list[dict] = []

    def __call__(self, server, tool, arguments, *, timeout=30.0):
        assert tool == TOOL_EXECUTE
        body = arguments["body"]
        name = body["tool_name"]
        args = body.get("arguments") or {}
        self.calls.append({"tool_name": name, "arguments": args})
        if name == "ZohoMail_list_accounts":
            return execute_envelope(
                {
                    "primaryAccount": {
                        "accountId": "acc-1",
                        "emailAddress": "me@example.com",
                        "isDefaultAccount": True,
                    }
                }
            )
        if name == TOOL_MAIL_LIST_FOLDERS:
            return execute_envelope(
                {
                    "folders": [
                        {"folderId": "f-inbox", "folderName": "Inbox", "folderType": "Inbox"},
                        {"folderId": "f-sent", "folderName": "Sent", "folderType": "Sent"},
                        {"folderId": "f-trash", "folderName": "Trash", "folderType": "Trash"},
                    ]
                }
            )
        if name == TOOL_MAIL_LIST_MAILS:
            folder_id = args["query_params"].get("folderId")
            if folder_id == "f-inbox":
                messages = [
                    {
                        "messageId": "m-1",
                        "fromAddress": "Avery Stone <avery@example.com>",
                        "toAddress": "Me <me@example.com>, Bob <bob@example.com>",
                        "subject": "Hello",
                    },
                    {
                        "messageId": "m-2",
                        "fromAddress": "bob@example.com",
                        "toAddress": "me@example.com",
                        "ccAddress": "Carol <carol@example.com>",
                        "subject": "Second",
                    },
                ]
            elif folder_id == "f-sent":
                messages = [
                    {
                        "messageId": "m-3",
                        "fromAddress": "me@example.com",
                        "toAddress": "Avery Stone <avery@example.com>",
                        "subject": "Re: Hello",
                    },
                    {
                        "messageId": "m-4",
                        "fromAddress": "me@example.com",
                        "toAddress": "dave@example.com",
                        "subject": "Third",
                    },
                ]
            else:
                messages = []
            return execute_envelope({"messages": messages, "nextPageToken": ""})
        raise AssertionError(f"Unexpected tool {name}")


class ContactServiceTests(unittest.TestCase):
    def test_contacts_are_extracted_ranked_and_cached(self) -> None:
        mcp = ContactMcp()
        service = MailboxService(mcp)
        contacts = service.list_contacts("acc-1")
        by_email = {contact["email"]: contact for contact in contacts}
        counts = [contact["count"] for contact in contacts]
        self.assertEqual(counts, sorted(counts, reverse=True))
        self.assertEqual(by_email["avery@example.com"]["name"], "Avery Stone")
        self.assertEqual(by_email["avery@example.com"]["count"], 2)
        self.assertEqual(by_email["bob@example.com"]["count"], 2)
        self.assertEqual(by_email["carol@example.com"]["name"], "Carol")
        self.assertIn("dave@example.com", by_email)
        self.assertNotIn("me@example.com", by_email)
        self.assertNotIn("f-trash", [
            call["arguments"]["query_params"].get("folderId")
            for call in mcp.calls
            if call["tool_name"] == TOOL_MAIL_LIST_MAILS
        ])

        cached = service.list_contacts("acc-1")
        self.assertEqual(cached, contacts)
        list_calls = [call for call in mcp.calls if call["tool_name"] == TOOL_MAIL_LIST_MAILS]
        self.assertEqual(len(list_calls), 2)


class WebmailBaseTests(unittest.TestCase):
    def test_derives_regional_webmail_origin(self) -> None:
        self.assertEqual(
            normalize_accounts(
                {"primaryAccount": {"accountId": "a", "incomingServerName": "pop.mail.zoho.in"}}
            )[0]["webmailBase"],
            "https://mail.zoho.in",
        )
        self.assertEqual(
            normalize_accounts(
                {"primaryAccount": {"accountId": "a", "incomingServerName": "imap.zoho.eu"}}
            )[0]["webmailBase"],
            "https://mail.zoho.eu",
        )
        self.assertEqual(
            normalize_accounts({"primaryAccount": {"accountId": "a", "country": "JP"}})[0][
                "webmailBase"
            ],
            "https://mail.zoho.jp",
        )
        self.assertEqual(
            normalize_accounts({"primaryAccount": {"accountId": "a"}})[0]["webmailBase"],
            "https://mail.zoho.com",
        )


def load_api_module():
    spec = importlib.util.spec_from_file_location(
        "mailbox_plugin_api_phase9_under_test",
        PLUGIN_ROOT / "dashboard" / "plugin_api.py",
    )
    assert spec and spec.loader
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


class FakeContactService:
    def __init__(self) -> None:
        self.calls: list[tuple[str, tuple, dict]] = []

    def list_contacts(self, account_id):
        self.calls.append(("list_contacts", (account_id,), {}))
        return [{"name": "Avery Stone", "email": "avery@example.com", "count": 2}]


class FakeRuntime:
    def __init__(self, service):
        self.service = service

    def has_context(self):
        return True

    def get_service(self):
        return self.service


class ContactRouteTests(unittest.TestCase):
    def test_contacts_route_returns_contacts(self) -> None:
        api = load_api_module()
        service = FakeContactService()
        with patch.object(api, "_find_runtime", return_value=FakeRuntime(service)):
            response = asyncio.run(api.contacts(accountId="acc-1"))
        self.assertEqual(response.status_code, 200)
        payload = json.loads(response.body.decode())
        self.assertEqual(payload["contacts"][0]["email"], "avery@example.com")
        self.assertEqual(service.calls, [("list_contacts", ("acc-1",), {})])


if __name__ == "__main__":
    unittest.main()
