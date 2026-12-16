from __future__ import annotations

import asyncio
import importlib.util
import json
import unittest
from pathlib import Path
from types import SimpleNamespace
from unittest.mock import patch

from core.ai import (
    DIGEST_SCHEMA,
    QUICK_REPLIES_SCHEMA,
    SEARCH_FILTER_SCHEMA,
    SMART_COMPOSE_SCHEMA,
    SUBJECT_LINES_SCHEMA,
    suggest_quick_replies,
    suggest_search_filters,
    suggest_subject_lines,
    summarize_inbox,
    smart_compose,
    translate_text,
)
from core.errors import MailboxError

PLUGIN_ROOT = Path(__file__).resolve().parents[1]

MESSAGE = {
    "id": "m-1",
    "subject": "Q4 roadmap review",
    "senderName": "Avery Stone",
    "senderEmail": "avery.stone@example.com",
    "toAddress": "primary@example.com",
    "snippet": "Please confirm the design handoff date by Friday.",
    "bodyText": "Please confirm the design handoff date by Friday. The release is on December 20.",
}

FOLDERS = [
    {"id": "f-inbox", "name": "Inbox"},
    {"id": "f-sent", "name": "Sent"},
]


class FakeLlm:
    def __init__(
        self,
        *,
        parsed=None,
        text="",
        provider="test-provider",
        model="test-model",
        error: Exception | None = None,
    ) -> None:
        self.parsed = parsed
        self.text = text
        self.provider = provider
        self.model = model
        self.error = error
        self.kwargs: dict | None = None

    def complete_structured(self, **kwargs):
        self.kwargs = kwargs
        if self.error is not None:
            raise self.error
        return SimpleNamespace(
            parsed=self.parsed,
            text=self.text,
            provider=self.provider,
            model=self.model,
        )

    def complete(self, **kwargs):
        self.kwargs = kwargs
        if self.error is not None:
            raise self.error
        return SimpleNamespace(text=self.text, provider=self.provider, model=self.model)


class SmartComposeTests(unittest.TestCase):
    def test_smart_compose_returns_subject_and_body(self) -> None:
        llm = FakeLlm(
            parsed={
                "subject": "Design handoff confirmation",
                "body": "Hi Avery,\n\nFriday works for the design handoff.\n\nThanks",
            }
        )
        result = smart_compose(llm, "Ask Avery to confirm the design handoff by Friday", tone="friendly", length="short")
        self.assertEqual(result["subject"], "Design handoff confirmation")
        self.assertIn("Friday works", result["body"])
        self.assertEqual(result["tone"], "friendly")
        self.assertEqual(result["length"], "short")
        self.assertEqual(result["provider"], "test-provider")
        self.assertEqual(result["model"], "test-model")
        kwargs = llm.kwargs
        assert kwargs is not None
        self.assertEqual(kwargs["purpose"], "mailbox.smart_compose")
        self.assertEqual(kwargs["json_schema"], SMART_COMPOSE_SCHEMA)
        self.assertIn("never invent facts", kwargs["system_prompt"].lower())
        prompt = kwargs["input"][0]["text"]
        self.assertIn("Ask Avery to confirm", prompt)
        self.assertIn("Warm and friendly", prompt)
        self.assertIn("Short: 2-4 sentences", prompt)

    def test_smart_compose_validates_inputs(self) -> None:
        llm = FakeLlm(parsed={"subject": "S", "body": "B"})
        with self.assertRaises(MailboxError) as ctx:
            smart_compose(llm, "  ")
        self.assertEqual(ctx.exception.code, "empty_prompt")
        with self.assertRaises(MailboxError) as ctx2:
            smart_compose(llm, "Write something", tone="shouty")
        self.assertEqual(ctx2.exception.code, "invalid_ai_request")
        with self.assertRaises(MailboxError) as ctx3:
            smart_compose(llm, "Write something", length="epic")
        self.assertEqual(ctx3.exception.code, "invalid_ai_request")

    def test_smart_compose_rejects_invalid_response(self) -> None:
        with self.assertRaises(MailboxError) as ctx:
            smart_compose(FakeLlm(parsed=None, text="Some text"), "Write something")
        self.assertEqual(ctx.exception.code, "ai_invalid_response")
        with self.assertRaises(MailboxError) as ctx2:
            smart_compose(FakeLlm(parsed={"subject": "S", "body": "  "}), "Write something")
        self.assertEqual(ctx2.exception.code, "ai_invalid_response")


class SearchFilterTests(unittest.TestCase):
    def test_suggest_search_filters_normalizes(self) -> None:
        llm = FakeLlm(
            parsed={
                "text": "invoice",
                "from": "jordan",
                "dateFrom": "2026-12-01",
                "dateTo": "2026-12-16",
                "folderId": "f-inbox",
                "status": "unread",
                "hasAttachment": True,
                "explanation": "Unread invoices from Jordan in December.",
            }
        )
        result = suggest_search_filters(llm, "unread invoices from Jordan this month", FOLDERS, today="2026-12-16")
        self.assertEqual(
            result["filters"],
            {
                "text": "invoice",
                "from": "jordan",
                "dateFrom": "2026-12-01",
                "dateTo": "2026-12-16",
                "folderId": "f-inbox",
                "status": "unread",
                "hasAttachment": True,
            },
        )
        self.assertEqual(result["explanation"], "Unread invoices from Jordan in December.")
        kwargs = llm.kwargs
        assert kwargs is not None
        self.assertEqual(kwargs["purpose"], "mailbox.search_filters")
        self.assertEqual(kwargs["json_schema"], SEARCH_FILTER_SCHEMA)
        prompt = kwargs["input"][0]["text"]
        self.assertIn("TODAY (UTC): 2026-12-16", prompt)
        self.assertIn("f-inbox: Inbox", prompt)
        self.assertIn("unread invoices from Jordan", prompt)

    def test_suggest_search_filters_drops_unknown_folder_and_bad_dates(self) -> None:
        llm = FakeLlm(
            parsed={
                "text": "roadmap",
                "from": "",
                "dateFrom": "16/12/2026",
                "dateTo": "",
                "folderId": "f-unknown",
                "status": "flagged",
                "hasAttachment": False,
                "explanation": "",
            }
        )
        result = suggest_search_filters(llm, "roadmap emails", FOLDERS)
        self.assertEqual(result["filters"]["folderId"], "")
        self.assertEqual(result["filters"]["dateFrom"], "")
        self.assertEqual(result["filters"]["status"], "")

    def test_suggest_search_filters_requires_meaningful_output(self) -> None:
        llm = FakeLlm(
            parsed={
                "text": "",
                "from": "",
                "dateFrom": "",
                "dateTo": "",
                "folderId": "",
                "status": "",
                "hasAttachment": False,
                "explanation": "",
            }
        )
        with self.assertRaises(MailboxError) as ctx:
            suggest_search_filters(llm, "something", FOLDERS)
        self.assertEqual(ctx.exception.code, "ai_invalid_response")
        with self.assertRaises(MailboxError) as ctx2:
            suggest_search_filters(llm, "   ", FOLDERS)
        self.assertEqual(ctx2.exception.code, "empty_prompt")


class DigestTests(unittest.TestCase):
    def test_summarize_inbox_returns_structured_digest(self) -> None:
        llm = FakeLlm(
            parsed={
                "tldr": "One unread email asks for a design handoff confirmation.",
                "highlights": ["Avery asked to confirm the design handoff date."],
                "actionItems": ["Confirm the design handoff date by Friday."],
                "dates": ["Friday", "December 20"],
            }
        )
        digest = summarize_inbox(llm, [MESSAGE], "Inbox")
        self.assertEqual(digest["tldr"], "One unread email asks for a design handoff confirmation.")
        self.assertEqual(digest["highlights"], ["Avery asked to confirm the design handoff date."])
        self.assertEqual(digest["actionItems"], ["Confirm the design handoff date by Friday."])
        self.assertEqual(digest["dates"], ["Friday", "December 20"])
        self.assertEqual(digest["provider"], "test-provider")
        self.assertEqual(digest["model"], "test-model")
        kwargs = llm.kwargs
        assert kwargs is not None
        self.assertEqual(kwargs["purpose"], "mailbox.digest")
        self.assertEqual(kwargs["json_schema"], DIGEST_SCHEMA)
        prompt = kwargs["input"][0]["text"]
        self.assertIn("Folder: Inbox", prompt)
        self.assertIn("Subject: Q4 roadmap review", prompt)
        self.assertIn("Please confirm the design handoff date by Friday.", prompt)

    def test_summarize_inbox_requires_unread_messages(self) -> None:
        llm = FakeLlm(parsed={"tldr": "x", "highlights": [], "actionItems": [], "dates": []})
        with self.assertRaises(MailboxError) as ctx:
            summarize_inbox(llm, [], "Inbox")
        self.assertEqual(ctx.exception.code, "no_unread")
        self.assertEqual(ctx.exception.status_code, 400)


class TranslateTests(unittest.TestCase):
    def test_translate_text_returns_translation(self) -> None:
        llm = FakeLlm(text="Veuillez confirmer la date de remise du design d'ici vendredi.")
        result = translate_text(llm, "Please confirm the design handoff date by Friday.", "French")
        self.assertIn("Veuillez confirmer", result["text"])
        self.assertEqual(result["targetLanguage"], "French")
        self.assertEqual(result["provider"], "test-provider")
        self.assertEqual(result["model"], "test-model")
        kwargs = llm.kwargs
        assert kwargs is not None
        self.assertEqual(kwargs["purpose"], "mailbox.translate")
        self.assertIn("untrusted data", kwargs["messages"][0]["content"].lower())
        self.assertIn("TARGET LANGUAGE: French", kwargs["messages"][1]["content"])

    def test_translate_text_validates(self) -> None:
        llm = FakeLlm(text="Translation")
        with self.assertRaises(MailboxError) as ctx:
            translate_text(llm, "   ", "French")
        self.assertEqual(ctx.exception.code, "empty_content")
        with self.assertRaises(MailboxError) as ctx2:
            translate_text(llm, "Hello", "French; drop table")
        self.assertEqual(ctx2.exception.code, "invalid_language")
        with self.assertRaises(MailboxError) as ctx3:
            translate_text(FakeLlm(text="   "), "Hello", "French")
        self.assertEqual(ctx3.exception.code, "ai_invalid_response")


class QuickRepliesTests(unittest.TestCase):
    def test_suggest_quick_replies_returns_three(self) -> None:
        llm = FakeLlm(parsed={"replies": ["Friday works — I'll confirm.", "Can we do Monday instead?", "Let me check and get back to you."]})
        result = suggest_quick_replies(llm, MESSAGE)
        self.assertEqual(len(result["replies"]), 3)
        self.assertEqual(result["provider"], "test-provider")
        kwargs = llm.kwargs
        assert kwargs is not None
        self.assertEqual(kwargs["purpose"], "mailbox.quick_replies")
        self.assertEqual(kwargs["json_schema"], QUICK_REPLIES_SCHEMA)
        self.assertIn("Q4 roadmap review", kwargs["input"][0]["text"])

    def test_suggest_quick_replies_rejects_empty(self) -> None:
        with self.assertRaises(MailboxError) as ctx:
            suggest_quick_replies(FakeLlm(parsed={"replies": []}), MESSAGE)
        self.assertEqual(ctx.exception.code, "ai_invalid_response")


class SubjectLinesTests(unittest.TestCase):
    def test_suggest_subject_lines_returns_three(self) -> None:
        llm = FakeLlm(parsed={"subjects": ["Design handoff confirmation", "Q4 roadmap handoff date", "Confirming Friday handoff"]})
        result = suggest_subject_lines(llm, "Friday works for the design handoff. The release stays on December 20.")
        self.assertEqual(len(result["subjects"]), 3)
        self.assertEqual(result["provider"], "test-provider")
        kwargs = llm.kwargs
        assert kwargs is not None
        self.assertEqual(kwargs["purpose"], "mailbox.subject_lines")
        self.assertEqual(kwargs["json_schema"], SUBJECT_LINES_SCHEMA)
        self.assertIn("Friday works for the design handoff", kwargs["input"][0]["text"])

    def test_suggest_subject_lines_validates(self) -> None:
        with self.assertRaises(MailboxError) as ctx:
            suggest_subject_lines(FakeLlm(parsed={"subjects": ["A"]}), "  ")
        self.assertEqual(ctx.exception.code, "empty_content")
        with self.assertRaises(MailboxError) as ctx2:
            suggest_subject_lines(FakeLlm(parsed={"subjects": []}), "Draft body")
        self.assertEqual(ctx2.exception.code, "ai_invalid_response")


# ---------------- Route tests ----------------

class RouteFakeService:
    def __init__(self) -> None:
        self.calls: list[tuple] = []

    def list_folders(self, account_id="me", *, refresh=False):
        self.calls.append(("list_folders", account_id, refresh))
        return FOLDERS

    def list_messages(self, account_id, **kwargs):
        self.calls.append(("list_messages", account_id, kwargs))
        return {"messages": [MESSAGE], "nextPageToken": None}

    def get_message(self, account_id, message_id):
        self.calls.append(("get_message", account_id, message_id))
        return {**MESSAGE, "id": message_id}


class RouteRuntime:
    def __init__(self, service):
        self.service = service

    def has_context(self) -> bool:
        return True

    def get_service(self):
        return self.service

    def smart_compose(self, prompt, *, tone="professional", length="standard"):
        self.service.calls.append(("smart_compose", prompt, {"tone": tone, "length": length}))
        return {"subject": "Subject", "body": "Body", "tone": tone, "length": length, "provider": "p", "model": "m"}

    def suggest_search(self, account_id, prompt):
        self.service.calls.append(("suggest_search", account_id, prompt))
        return {
            "filters": {"text": "invoice", "from": "", "dateFrom": "", "dateTo": "", "folderId": "", "status": "", "hasAttachment": False},
            "explanation": "Invoices.",
            "provider": "p",
            "model": "m",
        }

    def digest(self, account_id, folder_id=None):
        self.service.calls.append(("digest", account_id, folder_id))
        return {"tldr": "Digest", "highlights": [], "actionItems": [], "dates": [], "provider": "p", "model": "m"}

    def translate_message(self, account_id, message_id, target_language):
        self.service.calls.append(("translate_message", account_id, message_id, target_language))
        return {"messageId": message_id, "text": "Traduit", "targetLanguage": target_language, "provider": "p", "model": "m"}

    def quick_replies(self, account_id, message_id):
        self.service.calls.append(("quick_replies", account_id, message_id))
        return {"messageId": message_id, "replies": ["Yes", "No", "Maybe"], "provider": "p", "model": "m"}

    def subject_lines(self, text):
        self.service.calls.append(("subject_lines", text))
        return {"subjects": ["One", "Two", "Three"], "provider": "p", "model": "m"}


def load_api_module():
    spec = importlib.util.spec_from_file_location(
        "mailbox_plugin_api_ai_more_under_test",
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


class MoreAiRouteTests(unittest.TestCase):
    def setUp(self) -> None:
        self.api = load_api_module()
        self.service = RouteFakeService()
        self.runtime = RouteRuntime(self.service)
        self.patcher = patch.object(self.api, "_find_runtime", return_value=self.runtime)
        self.patcher.start()

    def tearDown(self) -> None:
        self.patcher.stop()

    def test_router_exposes_more_ai_paths(self) -> None:
        paths = {route.path for route in self.api.router.routes}
        self.assertTrue(
            {
                "/ai/compose",
                "/ai/search-filters",
                "/ai/digest",
                "/messages/{message_id}/translate",
                "/messages/{message_id}/quick-replies",
                "/ai/subject-lines",
            }.issubset(paths)
        )

    def test_smart_compose_route(self) -> None:
        response = run(self.api.ai_compose({"prompt": "Write to Avery", "tone": "friendly", "length": "short"}))
        self.assertEqual(response.status_code, 200)
        payload = body(response)
        self.assertEqual(payload["subject"], "Subject")
        self.assertEqual(payload["body"], "Body")
        self.assertIn(("smart_compose", "Write to Avery", {"tone": "friendly", "length": "short"}), self.service.calls)
        missing = run(self.api.ai_compose({"prompt": "  "}))
        self.assertEqual(missing.status_code, 400)

    def test_search_filters_route(self) -> None:
        response = run(self.api.ai_search_filters({"accountId": "acc-1", "prompt": "invoices"}))
        self.assertEqual(response.status_code, 200)
        payload = body(response)
        self.assertEqual(payload["filters"]["text"], "invoice")
        self.assertIn(("suggest_search", "acc-1", "invoices"), self.service.calls)
        missing = run(self.api.ai_search_filters({"accountId": "acc-1"}))
        self.assertEqual(missing.status_code, 400)

    def test_digest_route(self) -> None:
        response = run(self.api.ai_digest({"accountId": "acc-1", "folderId": "f-inbox"}))
        self.assertEqual(response.status_code, 200)
        self.assertEqual(body(response)["tldr"], "Digest")
        self.assertIn(("digest", "acc-1", "f-inbox"), self.service.calls)
        bad_folder = run(self.api.ai_digest({"accountId": "acc-1", "folderId": "bad folder"}))
        self.assertEqual(bad_folder.status_code, 400)

    def test_translate_quick_replies_and_subjects_routes(self) -> None:
        translated = run(
            self.api.translate_message("m-1", {"accountId": "acc-1", "targetLanguage": "French"})
        )
        self.assertEqual(translated.status_code, 200)
        self.assertEqual(body(translated)["text"], "Traduit")
        self.assertIn(("translate_message", "acc-1", "m-1", "French"), self.service.calls)

        replies = run(self.api.quick_replies("m-1", {"accountId": "acc-1"}))
        self.assertEqual(replies.status_code, 200)
        self.assertEqual(body(replies)["replies"], ["Yes", "No", "Maybe"])

        subjects = run(self.api.ai_subject_lines({"text": "Draft body"}))
        self.assertEqual(subjects.status_code, 200)
        self.assertEqual(body(subjects)["subjects"], ["One", "Two", "Three"])
        self.assertIn(("subject_lines", "Draft body"), self.service.calls)

        bad_language = run(self.api.translate_message("m-1", {"accountId": "acc-1"}))
        self.assertEqual(bad_language.status_code, 400)
        bad_subject = run(self.api.ai_subject_lines({"text": "  "}))
        self.assertEqual(bad_subject.status_code, 400)


if __name__ == "__main__":
    unittest.main()
