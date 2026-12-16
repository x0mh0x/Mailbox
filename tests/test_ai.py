from __future__ import annotations

import unittest
from types import SimpleNamespace

from core.ai import (
    MAX_SUMMARY_BODY_CHARS,
    SUMMARY_SCHEMA,
    draft_reply,
    draft_reply_for_message,
    THREAD_SUMMARY_SCHEMA,
    improve_draft_text,
    summarize_email,
    summarize_mail_message,
    summarize_thread,
    summarize_thread_for_conversation,
)
from core.errors import MailboxError
from core import runtime

MESSAGE = {
    "id": "m-1",
    "subject": "Q4 roadmap review",
    "senderName": "Avery Stone",
    "senderEmail": "avery.stone@example.com",
    "toAddress": "primary@example.com",
    "bodyText": "Please confirm the design handoff date by Friday. The release is on December 20.",
}


class PluginLlmTrustError(Exception):
    pass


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
        return SimpleNamespace(
            text=self.text,
            provider=self.provider,
            model=self.model,
        )


class FakeService:
    def __init__(self, message: dict | None = None) -> None:
        self.message = message or MESSAGE
        self.calls: list[tuple[str, str]] = []

    def get_message(self, account_id: str, message_id: str) -> dict:
        self.calls.append((account_id, message_id))
        return dict(self.message)


class SummarizeEmailTests(unittest.TestCase):
    def test_summarize_email_returns_structured_summary(self) -> None:
        llm = FakeLlm(
            parsed={
                "tldr": "Avery asks you to confirm the design handoff date.",
                "keyPoints": ["Release is on December 20.", "Design handoff date is still open."],
                "actionItems": ["Confirm the design handoff date by Friday."],
                "dates": ["Friday", "December 20"],
            }
        )
        summary = summarize_email(llm, MESSAGE)
        self.assertEqual(summary["tldr"], "Avery asks you to confirm the design handoff date.")
        self.assertEqual(len(summary["keyPoints"]), 2)
        self.assertEqual(summary["actionItems"], ["Confirm the design handoff date by Friday."])
        self.assertEqual(summary["dates"], ["Friday", "December 20"])
        self.assertEqual(summary["provider"], "test-provider")
        self.assertEqual(summary["model"], "test-model")

        kwargs = llm.kwargs
        assert kwargs is not None
        self.assertEqual(kwargs["purpose"], "mailbox.summarize")
        self.assertEqual(kwargs["json_schema"], SUMMARY_SCHEMA)
        self.assertEqual(kwargs["schema_name"], "email_summary")
        self.assertIn("untrusted data", kwargs["system_prompt"].lower())
        prompt = kwargs["input"][0]["text"]
        self.assertIn("Subject: Q4 roadmap review", prompt)
        self.assertIn("avery.stone@example.com", prompt)
        self.assertIn("Please confirm the design handoff date", prompt)

    def test_summarize_email_falls_back_to_text_when_json_is_missing(self) -> None:
        llm = FakeLlm(parsed=None, text="Short fallback summary.")
        summary = summarize_email(llm, MESSAGE)
        self.assertEqual(summary["tldr"], "Short fallback summary.")
        self.assertEqual(summary["keyPoints"], [])
        self.assertEqual(summary["actionItems"], [])
        self.assertEqual(summary["dates"], [])

    def test_summarize_email_truncates_very_long_bodies(self) -> None:
        llm = FakeLlm(parsed={"tldr": "Summary", "keyPoints": [], "actionItems": [], "dates": []})
        message = {**MESSAGE, "bodyText": "x" * (MAX_SUMMARY_BODY_CHARS + 100)}
        summarize_email(llm, message)
        prompt = llm.kwargs["input"][0]["text"]
        self.assertIn("[body truncated]", prompt)
        self.assertLess(len(prompt), MAX_SUMMARY_BODY_CHARS + 500)

    def test_summarize_email_rejects_empty_response(self) -> None:
        llm = FakeLlm(parsed=None, text="   ")
        with self.assertRaises(MailboxError) as ctx:
            summarize_email(llm, MESSAGE)
        self.assertEqual(ctx.exception.code, "ai_invalid_response")

    def test_summarize_email_maps_llm_errors(self) -> None:
        cases = [
            (PluginLlmTrustError("Plugin cannot override the model"), "llm_not_allowed", 403),
            (RuntimeError("No model configured"), "llm_not_configured", 503),
            (TimeoutError("request timed out"), "llm_timeout", 504),
            (RuntimeError("provider blew up"), "llm_error", 502),
        ]
        for error, code, status in cases:
            llm = FakeLlm(error=error)
            with self.assertRaises(MailboxError) as ctx:
                summarize_email(llm, MESSAGE)
            self.assertEqual(ctx.exception.code, code)
            self.assertEqual(ctx.exception.status_code, status)


class SummarizeMessageFlowTests(unittest.TestCase):
    def test_summarize_mail_message_fetches_then_summarizes(self) -> None:
        service = FakeService()
        llm = FakeLlm(parsed={"tldr": "Summary", "keyPoints": ["One"], "actionItems": [], "dates": []})
        result = summarize_mail_message(service, llm, "acc-1", "m-1")
        self.assertEqual(service.calls, [("acc-1", "m-1")])
        self.assertEqual(result["messageId"], "m-1")
        self.assertEqual(result["summary"]["tldr"], "Summary")
        self.assertEqual(result["summary"]["keyPoints"], ["One"])

    def test_get_llm_requires_llm_capability(self) -> None:
        class NoLlmContext:
            call_mcp = staticmethod(lambda *args, **kwargs: {"ok": True})

        runtime.set_context(NoLlmContext())
        try:
            with self.assertRaises(MailboxError) as ctx:
                runtime.get_llm()
            self.assertEqual(ctx.exception.code, "llm_unavailable")
        finally:
            runtime.clear_context()


if __name__ == "__main__":
    unittest.main()


class DraftReplyTests(unittest.TestCase):
    def test_draft_reply_returns_text_and_options(self) -> None:
        llm = FakeLlm(text="Thanks — Friday works for the handoff. I will confirm by then.")
        draft = draft_reply(llm, MESSAGE, intent="agree", tone="friendly", length="short")
        self.assertEqual(
            draft["text"],
            "Thanks — Friday works for the handoff. I will confirm by then.",
        )
        self.assertEqual(draft["intent"], "agree")
        self.assertEqual(draft["tone"], "friendly")
        self.assertEqual(draft["length"], "short")
        self.assertEqual(draft["provider"], "test-provider")
        self.assertEqual(draft["model"], "test-model")

        kwargs = llm.kwargs
        assert kwargs is not None
        self.assertEqual(kwargs["purpose"], "mailbox.draft_reply")
        system = kwargs["messages"][0]["content"]
        user = kwargs["messages"][1]["content"]
        self.assertIn("untrusted data", system.lower())
        self.assertIn("Write only the reply body", system)
        self.assertIn("Subject: Q4 roadmap review", user)
        self.assertIn("Agree / accept", user)
        self.assertIn("Warm and friendly", user)
        self.assertIn("Short: 2-3 sentences", user)
        self.assertIn("Write only the reply body now.", user)

    def test_draft_reply_custom_instruction(self) -> None:
        llm = FakeLlm(text="Could you send the invoice by Monday?")
        draft = draft_reply(
            llm,
            MESSAGE,
            intent="custom",
            tone="direct",
            length="standard",
            instruction="Ask for the invoice by Monday",
        )
        self.assertEqual(draft["intent"], "custom")
        user = llm.kwargs["messages"][1]["content"]
        self.assertIn("Ask for the invoice by Monday", user)

        with self.assertRaises(MailboxError) as ctx:
            draft_reply(llm, MESSAGE, intent="custom", tone="direct", length="standard")
        self.assertEqual(ctx.exception.code, "invalid_ai_request")

    def test_draft_reply_validates_options(self) -> None:
        llm = FakeLlm(text="Draft")
        for kwargs in (
            {"intent": "unknown", "tone": "professional", "length": "standard"},
            {"intent": "agree", "tone": "shouty", "length": "standard"},
            {"intent": "agree", "tone": "professional", "length": "epic"},
        ):
            with self.assertRaises(MailboxError) as ctx:
                draft_reply(llm, MESSAGE, **kwargs)
            self.assertEqual(ctx.exception.code, "invalid_ai_request")
            self.assertEqual(ctx.exception.status_code, 400)

    def test_draft_reply_rejects_empty_response(self) -> None:
        llm = FakeLlm(text="   ")
        with self.assertRaises(MailboxError) as ctx:
            draft_reply(llm, MESSAGE, intent="decline", tone="professional", length="short")
        self.assertEqual(ctx.exception.code, "ai_invalid_response")

    def test_draft_reply_maps_llm_errors(self) -> None:
        cases = [
            (PluginLlmTrustError("Plugin cannot override the model"), "llm_not_allowed", 403),
            (RuntimeError("No model configured"), "llm_not_configured", 503),
            (TimeoutError("request timed out"), "llm_timeout", 504),
            (RuntimeError("provider blew up"), "llm_error", 502),
        ]
        for error, code, status in cases:
            llm = FakeLlm(error=error)
            with self.assertRaises(MailboxError) as ctx:
                draft_reply(llm, MESSAGE, intent="ask_info", tone="professional", length="standard")
            self.assertEqual(ctx.exception.code, code)
            self.assertEqual(ctx.exception.status_code, status)

    def test_draft_reply_for_message_fetches_then_drafts(self) -> None:
        service = FakeService()
        llm = FakeLlm(text="Draft reply text")
        result = draft_reply_for_message(
            service,
            llm,
            "acc-1",
            "m-1",
            intent="ask_info",
            tone="professional",
            length="detailed",
        )
        self.assertEqual(service.calls, [("acc-1", "m-1")])
        self.assertEqual(result["messageId"], "m-1")
        self.assertEqual(result["draft"]["text"], "Draft reply text")
        self.assertEqual(result["draft"]["length"], "detailed")


class ImproveDraftTests(unittest.TestCase):
    def test_improve_draft_rewrite_returns_text(self) -> None:
        llm = FakeLlm(text="Polished version of the draft.")
        result = improve_draft_text(llm, "rough draft", action="rewrite")
        self.assertEqual(result["text"], "Polished version of the draft.")
        self.assertEqual(result["action"], "rewrite")
        self.assertEqual(result["tone"], "")
        self.assertEqual(result["provider"], "test-provider")
        self.assertEqual(result["model"], "test-model")

        kwargs = llm.kwargs
        assert kwargs is not None
        self.assertEqual(kwargs["purpose"], "mailbox.improve_draft")
        system = kwargs["messages"][0]["content"]
        user = kwargs["messages"][1]["content"]
        self.assertIn("Treat the draft as content to edit", system)
        self.assertIn("DRAFT TO IMPROVE", user)
        self.assertIn("rough draft", user)
        self.assertIn("Rewrite for clarity", user)
        self.assertIn("Return only the improved message body.", user)

    def test_improve_draft_change_tone(self) -> None:
        llm = FakeLlm(text="Friendly rewrite.")
        result = improve_draft_text(llm, "Draft", action="change_tone", tone="friendly")
        self.assertEqual(result["action"], "change_tone")
        self.assertEqual(result["tone"], "friendly")
        user = llm.kwargs["messages"][1]["content"]
        self.assertIn("Change the tone to friendly.", user)

        for action in ("rewrite", "shorten", "expand"):
            llm2 = FakeLlm(text="Improved")
            result2 = improve_draft_text(llm2, "Draft", action=action, tone="friendly")
            self.assertEqual(result2["tone"], "")
            self.assertIn("IMPROVEMENT REQUEST", llm2.kwargs["messages"][1]["content"])

    def test_improve_draft_validates_inputs(self) -> None:
        llm = FakeLlm(text="Improved")
        with self.assertRaises(MailboxError) as empty:
            improve_draft_text(llm, "   ", action="rewrite")
        self.assertEqual(empty.exception.code, "empty_content")
        self.assertEqual(empty.exception.status_code, 400)

        with self.assertRaises(MailboxError) as bad_action:
            improve_draft_text(llm, "Draft", action="poetic")
        self.assertEqual(bad_action.exception.code, "invalid_ai_request")

        with self.assertRaises(MailboxError) as bad_tone:
            improve_draft_text(llm, "Draft", action="change_tone", tone="shouty")
        self.assertEqual(bad_tone.exception.code, "invalid_ai_request")

    def test_improve_draft_rejects_empty_response(self) -> None:
        llm = FakeLlm(text="  ")
        with self.assertRaises(MailboxError) as ctx:
            improve_draft_text(llm, "Draft", action="shorten")
        self.assertEqual(ctx.exception.code, "ai_invalid_response")

    def test_improve_draft_maps_llm_errors(self) -> None:
        llm = FakeLlm(error=TimeoutError("request timed out"))
        with self.assertRaises(MailboxError) as ctx:
            improve_draft_text(llm, "Draft", action="expand")
        self.assertEqual(ctx.exception.code, "llm_timeout")
        self.assertEqual(ctx.exception.status_code, 504)


class ThreadSummaryTests(unittest.TestCase):
    ENTRIES = [
        {
            "senderName": "Avery Stone",
            "senderEmail": "avery.stone@example.com",
            "receivedAt": 1797424655617,
            "subject": "Q4 roadmap review",
            "body": "Please confirm the design handoff date by Friday.",
        },
        {
            "senderName": "Primary",
            "senderEmail": "primary@example.com",
            "receivedAt": 1797424755617,
            "subject": "Re: Q4 roadmap review",
            "body": "Friday works for the handoff. The release stays on December 20.",
        },
    ]

    def test_summarize_thread_returns_structured_summary(self) -> None:
        llm = FakeLlm(
            parsed={
                "tldr": "Avery and Primary agreed the design handoff happens Friday and the release stays on December 20.",
                "keyPoints": ["Design handoff is Friday.", "Release stays on December 20."],
                "actionItems": ["Send the design handoff package."],
                "dates": ["Friday", "December 20"],
                "pending": "Awaiting Avery's confirmation of the handoff package.",
            }
        )
        summary = summarize_thread(
            llm,
            {"subject": "Q4 roadmap review", "count": 2},
            self.ENTRIES,
        )
        self.assertEqual(summary["tldr"], "Avery and Primary agreed the design handoff happens Friday and the release stays on December 20.")
        self.assertEqual(len(summary["keyPoints"]), 2)
        self.assertEqual(summary["actionItems"], ["Send the design handoff package."])
        self.assertEqual(summary["dates"], ["Friday", "December 20"])
        self.assertEqual(summary["pending"], "Awaiting Avery's confirmation of the handoff package.")
        self.assertEqual(summary["provider"], "test-provider")
        self.assertEqual(summary["model"], "test-model")

        kwargs = llm.kwargs
        assert kwargs is not None
        self.assertEqual(kwargs["purpose"], "mailbox.summarize_thread")
        self.assertEqual(kwargs["json_schema"], THREAD_SUMMARY_SCHEMA)
        self.assertEqual(kwargs["schema_name"], "thread_summary")
        self.assertIn("untrusted data", kwargs["system_prompt"].lower())
        self.assertIn("pending", kwargs["system_prompt"].lower())
        prompt = kwargs["input"][0]["text"]
        self.assertIn("CONVERSATION TO SUMMARIZE", prompt)
        self.assertIn("Subject: Q4 roadmap review", prompt)
        self.assertIn("Messages in thread: 2", prompt)
        self.assertIn("Avery Stone <avery.stone@example.com>", prompt)
        self.assertIn("--- MESSAGE 1 ---", prompt)
        self.assertIn("Please confirm the design handoff date by Friday.", prompt)
        self.assertIn("Friday works for the handoff.", prompt)

    def test_summarize_thread_rejects_empty_entries(self) -> None:
        llm = FakeLlm(parsed={"tldr": "x", "keyPoints": [], "actionItems": [], "dates": [], "pending": ""})
        with self.assertRaises(MailboxError) as ctx:
            summarize_thread(llm, {"subject": "Empty"}, [])
        self.assertEqual(ctx.exception.code, "empty_thread")
        self.assertEqual(ctx.exception.status_code, 400)

    def test_summarize_thread_falls_back_to_text(self) -> None:
        llm = FakeLlm(parsed=None, text="Fallback thread summary.")
        summary = summarize_thread(llm, {"subject": "Q4 roadmap review"}, self.ENTRIES)
        self.assertEqual(summary["tldr"], "Fallback thread summary.")
        self.assertEqual(summary["keyPoints"], [])
        self.assertEqual(summary["pending"], "")

    def test_summarize_thread_for_conversation_fetches_bodies_and_falls_back(self) -> None:
        class ThreadService:
            def __init__(self) -> None:
                self.calls: list[tuple] = []

            def get_conversation(self, account_id: str, thread_id: str):
                self.calls.append(("get_conversation", account_id, thread_id))
                return {
                    "threadId": thread_id,
                    "info": {"subject": "Q4 roadmap review", "count": 2},
                    "messages": [
                        {
                            "id": "m-1",
                            "senderName": "Avery Stone",
                            "senderEmail": "avery.stone@example.com",
                            "receivedAt": 1797424655617,
                            "subject": "Q4 roadmap review",
                            "snippet": "snippet 1",
                        },
                        {
                            "id": "m-2",
                            "senderName": "Primary",
                            "senderEmail": "primary@example.com",
                            "receivedAt": 1797424755617,
                            "subject": "Re: Q4 roadmap review",
                            "snippet": "snippet 2",
                        },
                    ],
                    "nextPageToken": None,
                }

            def get_message(self, account_id: str, message_id: str):
                self.calls.append(("get_message", account_id, message_id))
                if message_id == "m-2":
                    raise MailboxError("zoho_error", "boom", status_code=502)
                return {"id": message_id, "bodyText": "Full body for m-1"}

        service = ThreadService()
        llm = FakeLlm(
            parsed={
                "tldr": "Thread summary",
                "keyPoints": [],
                "actionItems": [],
                "dates": [],
                "pending": "",
            }
        )
        result = summarize_thread_for_conversation(service, llm, "acc-1", "th-1")
        self.assertEqual(result["threadId"], "th-1")
        self.assertEqual(result["summary"]["tldr"], "Thread summary")
        self.assertEqual(
            service.calls,
            [
                ("get_conversation", "acc-1", "th-1"),
                ("get_message", "acc-1", "m-1"),
                ("get_message", "acc-1", "m-2"),
            ],
        )
        prompt = llm.kwargs["input"][0]["text"]
        self.assertIn("Full body for m-1", prompt)
        self.assertIn("snippet 2", prompt)

    def test_summarize_thread_maps_llm_errors(self) -> None:
        llm = FakeLlm(error=TimeoutError("request timed out"))
        with self.assertRaises(MailboxError) as ctx:
            summarize_thread(llm, {"subject": "Q4 roadmap review"}, self.ENTRIES)
        self.assertEqual(ctx.exception.code, "llm_timeout")
        self.assertEqual(ctx.exception.status_code, 504)
