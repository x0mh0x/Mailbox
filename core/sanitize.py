"""Conservative HTML sanitization for email bodies.

Zoho Mail returns untrusted HTML. We keep a small allowlist of structural tags
and safe link schemes, strip all styles/scripts/forms/event handlers, and block
remote images by default. When the user explicitly opts in for a message,
remote ``https://`` / ``http://`` images are kept with privacy-preserving
attributes while all other active content stays stripped.
"""

from __future__ import annotations

import html
import re
from html.parser import HTMLParser

_ALLOWED_TAGS = frozenset(
    {
        "p",
        "br",
        "div",
        "span",
        "strong",
        "b",
        "em",
        "i",
        "u",
        "s",
        "blockquote",
        "ul",
        "ol",
        "li",
        "a",
        "h1",
        "h2",
        "h3",
        "h4",
        "h5",
        "h6",
        "hr",
        "pre",
        "code",
        "table",
        "thead",
        "tbody",
        "tr",
        "th",
        "td",
    }
)
_VOID_TAGS = frozenset({"br", "hr"})
_DROP_CONTENT_TAGS = frozenset(
    {
        "script",
        "style",
        "iframe",
        "object",
        "embed",
        "form",
        "noscript",
        "template",
        "svg",
        "math",
    }
)
_SAFE_URL_RE = re.compile(r"^(https?:|mailto:)", re.IGNORECASE)
_REMOTE_IMAGE_URL_RE = re.compile(r"^https?://", re.IGNORECASE)


class _Sanitizer(HTMLParser):
    def __init__(self, *, allow_images: bool = False) -> None:
        super().__init__(convert_charrefs=True)
        self.parts: list[str] = []
        self._drop_depth = 0
        self.blocked_images = 0
        self.allow_images = allow_images

    def _handle_image(self, attrs: list[tuple[str, str | None]]) -> None:
        if not self.allow_images:
            self.blocked_images += 1
            return
        src = next((value for key, value in attrs if key.lower() == "src"), None)
        cleaned = (src or "").strip()
        if not cleaned or not _REMOTE_IMAGE_URL_RE.match(cleaned):
            self.blocked_images += 1
            return
        alt = next((value for key, value in attrs if key.lower() == "alt"), "") or ""
        width = next((value for key, value in attrs if key.lower() == "width"), "") or ""
        height = next((value for key, value in attrs if key.lower() == "height"), "") or ""
        parts = [f'src="{html.escape(cleaned, quote=True)}"']
        if alt.strip():
            parts.append(f'alt="{html.escape(alt.strip(), quote=True)}"')
        if width.strip().isdigit():
            parts.append(f'width="{width.strip()}"')
        if height.strip().isdigit():
            parts.append(f'height="{height.strip()}"')
        parts.append('loading="lazy"')
        parts.append('referrerpolicy="no-referrer"')
        parts.append('decoding="async"')
        self.parts.append(f'<img {" ".join(parts)}>')

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        tag = tag.lower()
        if tag in _DROP_CONTENT_TAGS:
            self._drop_depth += 1
            return
        if self._drop_depth:
            return
        if tag == "img":
            self._handle_image(attrs)
            return
        if tag not in _ALLOWED_TAGS:
            return
        if tag in _VOID_TAGS:
            self.parts.append(f"<{tag}>")
            return
        attr_text = ""
        if tag == "a":
            href = next((value for key, value in attrs if key.lower() == "href"), None)
            if href and _SAFE_URL_RE.match(href.strip()):
                attr_text = (
                    f' href="{html.escape(href.strip(), quote=True)}"'
                    ' rel="noopener noreferrer nofollow"'
                )
        self.parts.append(f"<{tag}{attr_text}>")

    def handle_startendtag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        tag = tag.lower()
        if self._drop_depth:
            return
        if tag == "img":
            self._handle_image(attrs)
            return
        if tag in _VOID_TAGS:
            self.parts.append(f"<{tag}>")

    def handle_endtag(self, tag: str) -> None:
        tag = tag.lower()
        if tag in _DROP_CONTENT_TAGS:
            if self._drop_depth:
                self._drop_depth -= 1
            return
        if self._drop_depth:
            return
        if tag in _ALLOWED_TAGS and tag not in _VOID_TAGS:
            self.parts.append(f"</{tag}>")

    def handle_data(self, data: str) -> None:
        if self._drop_depth:
            return
        self.parts.append(html.escape(data, quote=False))

    def handle_comment(self, data: str) -> None:
        del data


class _TextExtractor(HTMLParser):
    def __init__(self) -> None:
        super().__init__(convert_charrefs=True)
        self.parts: list[str] = []
        self._drop_depth = 0

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        tag = tag.lower()
        if tag in _DROP_CONTENT_TAGS:
            self._drop_depth += 1
        elif not self._drop_depth and tag in {"br", "p", "div", "li", "tr", "blockquote"}:
            self.parts.append("\n")

    def handle_endtag(self, tag: str) -> None:
        tag = tag.lower()
        if tag in _DROP_CONTENT_TAGS:
            if self._drop_depth:
                self._drop_depth -= 1
        elif not self._drop_depth and tag in {"p", "div", "li", "tr", "blockquote"}:
            self.parts.append("\n")

    def handle_data(self, data: str) -> None:
        if not self._drop_depth:
            self.parts.append(data)


def sanitize_html_with_meta(raw: object, *, allow_images: bool = False) -> tuple[str, int]:
    source = str(raw or "")
    parser = _Sanitizer(allow_images=allow_images)
    try:
        parser.feed(source)
        parser.close()
    except Exception:
        return html.escape(source, quote=False), 0
    safe = "".join(parser.parts).strip()
    return safe, parser.blocked_images


def sanitize_html(raw: object, *, allow_images: bool = False) -> str:
    safe, _blocked = sanitize_html_with_meta(raw, allow_images=allow_images)
    return safe


def strip_html(raw: object) -> str:
    source = str(raw or "")
    parser = _TextExtractor()
    try:
        parser.feed(source)
        parser.close()
    except Exception:
        return re.sub(r"<[^>]+>", " ", source)
    text = "".join(parser.parts)
    text = text.replace("\r\n", "\n").replace("\r", "\n")
    text = re.sub(r"[ \t]+", " ", text)
    text = re.sub(r"\n{3,}", "\n\n", text)
    return text.strip()


def collapse_whitespace(raw: object) -> str:
    return re.sub(r"\s+", " ", str(raw or "")).strip()
