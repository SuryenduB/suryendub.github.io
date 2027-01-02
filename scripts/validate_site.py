#!/usr/bin/env python3
"""Validate the built Jekyll site before review or deployment.

Usage:
  python3 scripts/validate_site.py --site _site
  python3 scripts/validate_site.py --site _site --baseurl /repo

Checks source post front matter and media, then inspects the built HTML, RSS,
sitemap, and search corpus for broken links, metadata problems, ad wiring, and
accessibility smoke failures. Exit code 0 means no errors were found.
"""

from __future__ import annotations

import argparse
import json
import re
import shutil
import struct
import subprocess
import sys
import urllib.parse
import xml.etree.ElementTree as ET
from html.parser import HTMLParser
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
VOID_TAGS = {
    "area", "base", "br", "col", "embed", "hr", "img", "input", "link",
    "meta", "param", "source", "track", "wbr",
}
CAPTURE_TAGS = {"a", "button", "h1", "h2", "h3", "h4", "h5", "h6", "title"}
DEFAULT_SITE_URL = "https://suryendub.github.io"
DEFAULT_SHARE_IMAGE = "/assets/img/share-default.png"
LONG_POST = "2024-03-01-Powershell-Connector-for-EntraID/index.html"
SMOKE_PAGES = {
    "home": "index.html",
    "about": "aboutme/index.html",
    "tags": "tags/index.html",
    "long post": LONG_POST,
}
ALLOWED_POST_KEYS = {
    "layout", "title", "subtitle", "share-title", "share-description",
    "share-img", "cover-img", "cover-alt", "thumbnail-img", "tags", "readtime",
    "last-updated", "author", "comments", "social-share", "show-avatar",
    "full-width", "mathjax", "gh-repo", "gh-badge", "nav-short",
    "header-extra", "footer-extra", "before-content", "after-content",
    "head-extra", "language", "js", "ext-js", "css", "ext-css", "image",
    "date", "permalink", "published", "category", "categories",
    "excerpt_separator",
    "content_id", "pillar", "difficulty", "technologies", "last_reviewed",
    "featured", "series", "series_order", "related_posts",
    "search_exclude", "noindex",
}
IMAGE_FIELDS = ("share-img", "cover-img", "thumbnail-img")

def clean_text(value: str) -> str:
    return re.sub(r"\s+", " ", value.replace("\xa0", " ")).strip()


_YAML_CACHE: dict[str, object] = {}
_YAML_RUBY = r"""
require "yaml"
require "json"
require "date"

def convert(value)
  case value
  when Hash
    value.each_with_object({}) { |(key, item), out| out[key.to_s] = convert(item) }
  when Array
    value.map { |item| convert(item) }
  when Date, Time
    value.to_s
  when String, Integer, Float, TrueClass, FalseClass, NilClass
    value
  else
    value.to_s
  end
end

docs = STDIN.read.split("\x00", -1).map do |source|
  begin
    convert(YAML.safe_load(source, permitted_classes: [Date, Time], aliases: true) || {})
  rescue StandardError => error
    { "__yaml_error__" => error.message }
  end
end
STDOUT.write(JSON.generate(docs))
"""


def _load_yaml_many(texts: list[str]) -> list[object]:
    unique = list(dict.fromkeys(texts))
    missing = [text for text in unique if text not in _YAML_CACHE]
    if missing:
        ruby = shutil.which("ruby")
        if ruby is None:
            for text in missing:
                _YAML_CACHE[text] = {"__yaml_error__": "ruby is required to parse repository YAML"}
        else:
            proc = subprocess.run(
                [ruby, "-e", _YAML_RUBY],
                input="\0".join(missing),
                text=True,
                capture_output=True,
                cwd=ROOT,
            )
            if proc.returncode != 0:
                message = proc.stderr.strip() or f"ruby exited {proc.returncode}"
                for text in missing:
                    _YAML_CACHE[text] = {"__yaml_error__": message}
            else:
                try:
                    parsed = json.loads(proc.stdout)
                except json.JSONDecodeError as exc:
                    parsed = [{"__yaml_error__": f"invalid YAML parser output: {exc}"}] * len(missing)
                if not isinstance(parsed, list) or len(parsed) != len(missing):
                    parsed = [{"__yaml_error__": "YAML parser output count mismatch"}] * len(missing)
                for text, doc in zip(missing, parsed):
                    _YAML_CACHE[text] = doc if isinstance(doc, (dict, list)) else {}
    return [_YAML_CACHE[text] for text in texts]


def front_matter_snippet(text: str):
    if not text.startswith("---"):
        return None
    match = re.match(r"^---\r?\n(.*?)\r?\n---[ \t]*(?:\r?\n|$)", text, re.DOTALL)
    if not match:
        return ""
    return match.group(1)


def parse_front_matter(text: str):
    snippet = front_matter_snippet(text)
    if snippet is None:
        return None
    parsed = _load_yaml_many([snippet])[0]
    return parsed if isinstance(parsed, dict) else {}


def split_front_matter(text: str):
    match = re.match(r"^---\r?\n(.*?)\r?\n---[ \t]*(?:\r?\n|$)", text, re.DOTALL)
    if not match:
        return None, text
    return parse_front_matter(text), text[match.end():]


def iter_image_paths(value):
    if isinstance(value, str):
        yield value
    elif isinstance(value, dict):
        for key in value:
            yield from iter_image_paths(key)
    elif isinstance(value, list):
        for item in value:
            yield from iter_image_paths(item)


def png_dimensions(path: Path):
    try:
        data = path.read_bytes()[:24]
    except OSError:
        return None
    if len(data) >= 24 and data[:8] == b"\x89PNG\r\n\x1a\n" and data[12:16] == b"IHDR":
        return struct.unpack(">II", data[16:24])
    return None


class PageParser(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.stack: list[tuple[str, dict[str, str]]] = []
        self.elements: list[tuple[str, dict[str, str]]] = []
        self.captures: list[dict] = []
        self.links: list[dict] = []
        self.buttons: list[dict] = []
        self.headings: list[dict] = []
        self.images: list[dict] = []
        self.icons: list[dict] = []
        self.iframes: list[dict] = []
        self.scripts: list[dict] = []
        self.ins: list[dict] = []
        self.metas: list[dict] = []
        self.link_tags: list[dict] = []
        self.ids: list[str] = []
        self.titles: list[str] = []
        self.html_attrs: list[dict[str, str]] = []

    def handle_startendtag(self, tag, attrs):
        self.handle_starttag(tag, attrs)
        if tag.lower() not in VOID_TAGS:
            self.handle_endtag(tag)

    def handle_starttag(self, tag, attrs):
        tag = tag.lower()
        attrs_dict: dict[str, str] = {}
        for key, value in attrs:
            key = key.lower()
            attrs_dict[key] = "" if value is None else value
        self.elements.append((tag, attrs_dict))
        if tag == "html":
            self.html_attrs.append(attrs_dict)
        if tag == "meta":
            self.metas.append(attrs_dict)
        if tag == "link":
            self.link_tags.append(attrs_dict)
        if tag == "script":
            self.scripts.append(attrs_dict)
        if tag == "ins":
            self.ins.append(attrs_dict)
        if attrs_dict.get("id", ""):
            self.ids.append(attrs_dict["id"])

        in_hidden = any(
            ancestor.get("aria-hidden", "").lower() == "true"
            or ancestor.get("role", "").lower() in ("presentation", "none")
            for _, ancestor in self.stack
        )
        in_labeled_anchor = any(
            ancestor_tag == "a" and ancestor.get("aria-label", "").strip()
            for ancestor_tag, ancestor in self.stack
        )

        if tag == "img":
            self.images.append({
                "attrs": attrs_dict,
                "in_hidden": in_hidden,
                "in_labeled_anchor": in_labeled_anchor,
            })
            alt = attrs_dict.get("alt", "")
            if alt:
                for capture in self.captures:
                    capture["text"].append(alt)
        if tag == "iframe":
            self.iframes.append(attrs_dict)
        if tag == "i" and "fa" in attrs_dict.get("class", ""):
            self.icons.append({
                "attrs": attrs_dict,
                "in_hidden": in_hidden or attrs_dict.get("aria-hidden", "").lower() == "true",
            })
        if tag in CAPTURE_TAGS:
            self.captures.append({
                "tag": tag,
                "attrs": attrs_dict,
                "text": [],
                "in_hidden": in_hidden,
            })
        if tag not in VOID_TAGS:
            self.stack.append((tag, attrs_dict))

    def handle_endtag(self, tag):
        tag = tag.lower()
        if tag in CAPTURE_TAGS:
            index = None
            for position in range(len(self.captures) - 1, -1, -1):
                if self.captures[position]["tag"] == tag:
                    index = position
                    break
            if index is not None:
                capture = self.captures.pop(index)
                text = clean_text("".join(capture["text"]))
                if tag == "a":
                    self.links.append({
                        "attrs": capture["attrs"],
                        "text": text,
                        "in_hidden": capture["in_hidden"],
                    })
                elif tag == "button":
                    self.buttons.append({
                        "attrs": capture["attrs"],
                        "text": text,
                        "in_hidden": capture["in_hidden"],
                    })
                elif tag == "title":
                    self.titles.append(text)
                elif tag in ("h1", "h2", "h3", "h4", "h5", "h6"):
                    self.headings.append({
                        "level": int(tag[1]),
                        "text": text,
                        "attrs": capture["attrs"],
                    })
        if tag in VOID_TAGS:
            return
        for position in range(len(self.stack) - 1, -1, -1):
            if self.stack[position][0] == tag:
                del self.stack[position:]
                break

    def handle_data(self, data):
        if self.captures:
            for capture in self.captures:
                capture["text"].append(data)


class Validator:
    def __init__(self, site: Path, baseurl: str):
        self.site = site
        self.baseurl = baseurl.rstrip("/")
        self.errors: list[str] = []
        self.warnings: list[str] = []
        self.config_text = (ROOT / "_config.yml").read_text(encoding="utf-8")
        parsed_config = _load_yaml_many([self.config_text])[0]
        self.config = parsed_config if isinstance(parsed_config, dict) else {}
        if "__yaml_error__" in self.config:
            self.error(f"_config.yml: invalid YAML: {self.config['__yaml_error__']}")
            self.config = {}
        self.site_title = str(self.config.get("title") or "IAM And Beyond")
        self.site_url = str(self.config.get("url") or DEFAULT_SITE_URL).rstrip("/")
        self.site_netloc = urllib.parse.urlsplit(self.site_url).netloc.lower()
        self.site_description = str(self.config.get("description") or "")
        self.default_share_image = str(
            self.config.get("default_share_image") or DEFAULT_SHARE_IMAGE
        )
        self.gtag = str(self.config.get("gtag") or "")
        ads = self.config.get("ads", {})
        self.ads = {str(key): str(value) for key, value in ads.items()} if isinstance(ads, dict) else {}
        self.default_share_dimensions = png_dimensions(
            ROOT / self.default_share_image.lstrip("/")
        ) if self.default_share_image.startswith("/") else None

        # Parse all source front matter in one Ruby/YAML batch. This keeps the
        # validator compatible with the YAML forms Jekyll accepts (lists,
        # folded scalars, caption hashes, quoted tags with commas).
        sources = list((ROOT / "_posts").glob("*.md"))
        sources.extend(ROOT / name for name in ("index.html", "aboutme.md", "tags.html", "404.html"))
        snippets = []
        for path in sources:
            if path.is_file():
                snippet = front_matter_snippet(path.read_text(encoding="utf-8", errors="replace"))
                if snippet:
                    snippets.append(snippet)
        if snippets:
            _load_yaml_many(snippets)
        self.meta_keys: set[str] = set()
        self.pages: dict[str, dict] = {}
        self.posts: dict[str, dict] = {}
        self.post_sources: dict[str, dict] = {}
        self.source_pages: dict[str, Path] = {
            "index.html": ROOT / "index.html",
            "aboutme/index.html": ROOT / "aboutme.md",
            "tags/index.html": ROOT / "tags.html",
            "404.html": ROOT / "404.html",
        }
        self.draft_stems = self._draft_stems()

    def error(self, message: str) -> None:
        self.errors.append(message)

    def warn(self, message: str) -> None:
        self.warnings.append(message)

    def _draft_stems(self) -> list[str]:
        drafts = ROOT / "_drafts"
        if not drafts.is_dir():
            return []
        return [path.stem for path in sorted(drafts.glob("*.md"))]

    def add_source_page(self, built_rel: str, source: Path) -> None:
        self.source_pages[built_rel] = source

    def internal_path(self, url: str):
        parts = urllib.parse.urlsplit(url.strip())
        if parts.scheme and parts.scheme not in ("http", "https"):
            return None
        if parts.netloc and parts.netloc.lower() != self.site_netloc:
            return None
        path = urllib.parse.unquote(parts.path)
        if self.baseurl and (
            path == self.baseurl or path.startswith(self.baseurl + "/")
        ):
            path = path[len(self.baseurl):] or "/"
        if not path.startswith("/"):
            path = "/" + path
        return path

    def resolve_path(self, url_path: str):
        clean = urllib.parse.unquote(url_path)
        if not clean.startswith("/"):
            return None
        relative = clean.lstrip("/")
        if relative == "":
            candidates = ["index.html"]
        elif clean.endswith("/"):
            candidates = [relative + "index.html"]
        else:
            candidates = [relative, relative.rstrip("/") + "/index.html", relative + ".html"]
        for candidate in candidates:
            path = self.site / candidate
            if path.is_file():
                try:
                    return path.resolve().relative_to(self.site.resolve()).as_posix()
                except ValueError:
                    return None
        return None

    def load_metadata(self) -> None:
        data_file = ROOT / "_data" / "image_metadata.yml"
        if not data_file.is_file():
            self.error("_data/image_metadata.yml is missing.")
            return
        text = data_file.read_text(encoding="utf-8")
        for match in re.finditer(r'^("(?:[^"\\]|\\.)*"):\s*$', text, re.MULTILINE):
            key = json.loads(match.group(1))
            self.meta_keys.add(key)
        for url in sorted(self.meta_keys):
            webp = url.rsplit(".", 1)[0] + ".webp"
            path = ROOT / urllib.parse.unquote(webp).lstrip("/")
            if not path.is_file():
                self.error(f"Missing WebP preview for {url}: {path.relative_to(ROOT)}")
        for match in re.finditer(r"^\s+(width|height):\s*(\d+)\s*$", text, re.MULTILINE):
            if int(match.group(2)) <= 0:
                self.error("Image metadata has a non-positive dimension.")

    def validate_front_matter_image(self, context: str, key: str, value: str) -> None:
        if not isinstance(value, str):
            return
        value = value.strip()
        if not value or value.startswith(("http://", "https://")):
            return
        if value.startswith("assets/"):
            self.error(f"{context}: {key} must start with /assets/, not assets/ ({value}).")
            return
        if not value.startswith("/assets/"):
            self.error(f"{context}: {key} must be a site path starting with /assets/ ({value}).")
            return
        if re.search(r"\s", value):
            self.error(f"{context}: {key} contains raw whitespace; use %20 or rename it ({value}).")
            return
        path = ROOT / urllib.parse.unquote(value).lstrip("/")
        if not path.is_file():
            self.error(f"{context}: {key} points to a missing file ({value}).")
            return
        if key in ("cover-img", "thumbnail-img") and value not in self.meta_keys:
            self.error(f"{context}: {key} has no _data/image_metadata.yml entry ({value}).")

    def validate_posts(self) -> None:
        post_dir = ROOT / "_posts"
        post_files = sorted(post_dir.iterdir())
        for path in post_files:
            if not path.is_file():
                continue
            if path.suffix != ".md":
                self.error(f"_posts/{path.name}: only Markdown posts belong in _posts (move assets to assets/).")
        md_files = [path for path in post_files if path.suffix == ".md"]
        if not md_files:
            self.error("No posts found in _posts/.")
            return
        self.lang_posts = len(md_files)
        for path in md_files:
            context = f"_posts/{path.name}"
            if not re.match(r"^\d{4}-\d{2}-\d{2}-.+\.md$", path.name):
                self.error(f"{context}: file name must use YYYY-MM-DD-slug.md.")
            text = path.read_text(encoding="utf-8", errors="replace")
            if not text.startswith("---"):
                self.error(f"{context}: missing YAML front matter (move drafts to _drafts/).")
                continue
            if len(re.findall(r"{%\s*raw\s*%}", text)) != len(re.findall(r"{%\s*endraw\s*%}", text)):
                self.error(f"{context}: unbalanced raw/endraw tags.")
            front_matter, body = split_front_matter(text)
            if front_matter is None:
                self.error(f"{context}: invalid YAML front matter delimiters.")
                continue
            if "__yaml_error__" in front_matter:
                self.error(f"{context}: invalid YAML front matter: {front_matter['__yaml_error__']}")
                continue

            if "subtittle" in front_matter:
                self.error(f"{context}: misspelled front matter key subtittle; use subtitle.")
            for key in front_matter:
                if key not in ALLOWED_POST_KEYS and key != "subtittle":
                    self.warn(f"{context}: non-standard front matter key {key!r}.")
            if str(front_matter.get("layout", "")).strip() != "post":
                self.error(f"{context}: layout must be post.")
            title = front_matter.get("title")
            if not isinstance(title, str) or not title.strip():
                self.error(f"{context}: title is required.")
            subtitle = front_matter.get("subtitle")
            if subtitle is not None and not isinstance(subtitle, str):
                self.error(f"{context}: subtitle must be a string.")
            cover_alt = front_matter.get("cover-alt")
            if cover_alt is not None and not isinstance(cover_alt, str):
                self.error(f"{context}: cover-alt must be a string.")
            tags = front_matter.get("tags")
            if tags is not None:
                if not isinstance(tags, list) or not tags or any(not str(tag).strip() for tag in tags):
                    self.error(f"{context}: tags must be a non-empty inline list.")
            for key in IMAGE_FIELDS:
                if key not in front_matter:
                    continue
                for value in iter_image_paths(front_matter[key]):
                    if isinstance(value, str):
                        self.validate_front_matter_image(context, key, value)

            headings = []
            for line_no, line in enumerate(body.splitlines(), 1):
                if re.match(r"^[.'\"]!\[", line):
                    self.error(f"{context}:{line_no}: malformed image line starts with punctuation.")
            headings = self.scan_body_headings(body)
            if headings:
                self.error(f"{context}: post body contains an H1 heading ({headings[0]}); the layout renders the only H1.")

            self.scan_body(context, body, is_sample=path.name == "2020-02-28-sample-markdown.md")
            self.scan_liquid(context, body, is_sample=path.name == "2020-02-28-sample-markdown.md")

            # The built page path is mapped after load_pages(), because Jekyll
            # slugifies file names (spaces and repeated hyphens change).
            self.post_sources[path.stem] = {
                "source": path,
                "front_matter": front_matter,
                "context": context,
            }

        # Drafts must not be published.
        for stem in self.draft_stems:
            for candidate in self.site.rglob("*"):
                if candidate.is_file() and stem.lower() in candidate.as_posix().lower():
                    self.error(f"Draft content appears in build output: {candidate.relative_to(self.site)}")
                    break

    def scan_body_headings(self, body: str) -> list[str]:
        text = re.sub(r"{%\s*raw\s*%}.*?{%\s*endraw\s*%}", "", body, flags=re.DOTALL)
        in_fence = None
        found = []
        for line in text.splitlines():
            fence = re.match(r"^\s*(```+|~~~+)", line)
            if fence:
                marker = fence.group(1)[0]
                if in_fence is None:
                    in_fence = marker
                elif marker == in_fence:
                    in_fence = None
                continue
            if in_fence is None and re.match(r"^\s{0,3}#\s+\S", line):
                found.append(line.strip()[:80])
        return found

    def scan_liquid(self, context: str, body: str, is_sample: bool) -> None:
        if is_sample:
            return
        without_raw = re.sub(r"{%\s*raw\s*%}.*?{%\s*endraw\s*%}", "", body, flags=re.DOTALL)
        for match in re.finditer(r"{{.*?}}|{%.*?%}", without_raw, flags=re.DOTALL):
            token = match.group(0)
            if re.match(r"^{%\s*post_url\s+[\w.-]+\s*%}$", token):
                post_name = token.split()[2]
                if not (ROOT / "_posts" / (post_name + ".md")).is_file():
                    self.error(f"{context}: post_url target does not exist: {post_name}.")
            else:
                self.error(f"{context}: unescaped Liquid outside raw tags: {token[:80]!r}")

    def validate_local_asset(self, context: str, url: str) -> None:
        url = url.strip().strip("<>").strip()
        if not url:
            return
        if url.startswith(("http://", "https://", "//", "data:", "mailto:", "tel:")):
            return
        if url.startswith("{{") or url.startswith("{%"):
            return
        if not url.startswith("/"):
            self.error(f"{context}: local media path must start with / ({url}).")
            return
        if re.search(r" ", url):
            self.error(f"{context}: local media path contains a space ({url}).")
            return
        clean = urllib.parse.unquote(urllib.parse.urlsplit(url).path)
        path = ROOT / clean.lstrip("/")
        if not path.is_file():
            self.error(f"{context}: missing local media file ({url}).")

    def parse_html_attrs(self, text: str) -> dict[str, str]:
        attrs: dict[str, str] = {}
        for match in re.finditer(r'([A-Za-z_:][-A-Za-z0-9_:.]*)\s*=\s*("([^"]*)"|\'([^\']*)\')', text):
            attrs[match.group(1).lower()] = match.group(3) if match.group(3) is not None else match.group(4)
        return attrs

    def scan_body(self, context: str, body: str, is_sample: bool) -> None:
        without_raw = re.sub(r"{%\s*raw\s*%}.*?{%\s*endraw\s*%}", "", body, flags=re.DOTALL)
        # Remove fenced blocks and inline code for Markdown/HTML checks. Liquid is
        # checked separately on the text before raw removal.
        text = re.sub(
            r"(?ms)^[ \t]*(`{3,}|~{3,})[^\n]*\n.*?^[ \t]*\1[ \t]*$",
            "",
            without_raw,
        )
        text = re.sub(r"`+[^`]*?`+", "", text, flags=re.DOTALL)

        for match in re.finditer(r"!\[([^\]]*)\]\(([^)]+)\)", text):
            alt = match.group(1).strip()
            target = match.group(2).strip()
            if target.startswith("<") and ">" in target:
                url = target[1:target.index(">")]
            else:
                url = target.split()[0] if target.split() else ""
            if not alt:
                self.error(f"{context}: Markdown image has empty alt text ({url or 'unknown'}).")
            self.validate_local_asset(context, url)

        for match in re.finditer(r"(?<!!)\[([^\]]*)\]\(([^)]+)\)", text):
            label = match.group(1).strip()
            target = match.group(2).strip()
            if target.startswith("<") and ">" in target:
                target = target[1:target.index(">")]
            target = target.split()[0] if target.split() else ""
            if not target:
                continue
            if target.startswith("{%"):
                continue
            if target.startswith("{{"):
                if is_sample:
                    continue
                self.error(f"{context}: unrendered Liquid template link target ({target[:40]}).")
                continue
            if target.startswith(("http://", "https://", "mailto:", "tel:", "#")):
                self.validate_post_link_target(context, target)
                continue
            if target.startswith("/"):
                self.validate_post_link_target(context, target)
                continue
            self.error(f"{context}: relative, tilde, or placeholder link target ({target}).")

        for match in re.finditer(r"<img\b([^>]*)>", text, re.IGNORECASE | re.DOTALL):
            attrs = self.parse_html_attrs(match.group(1))
            if "alt" not in attrs:
                self.error(f"{context}: HTML img is missing alt.")
            elif not attrs.get("alt", "").strip() and attrs.get("aria-hidden", "").lower() != "true":
                self.error(f"{context}: HTML img has empty alt without aria-hidden.")
            self.validate_local_asset(context, attrs.get("src", ""))

        for match in re.finditer(r"<video\b([^>]*)>", text, re.IGNORECASE | re.DOTALL):
            tag_text = match.group(0)
            attrs = self.parse_html_attrs(match.group(1))
            if not attrs.get("poster"):
                self.error(f"{context}: video is missing a poster attribute.")
            else:
                self.validate_local_asset(context, attrs["poster"])
            if attrs.get("preload") != "metadata":
                self.error(f"{context}: video must set preload=\"metadata\".")
            if "controls" not in attrs and not re.search(r"\bcontrols\b", tag_text, re.IGNORECASE):
                self.error(f"{context}: video is missing controls.")

        for match in re.finditer(r"<source\b([^>]*)>", text, re.IGNORECASE | re.DOTALL):
            attrs = self.parse_html_attrs(match.group(1))
            self.validate_local_asset(context, attrs.get("src", ""))

        for match in re.finditer(r"<iframe\b([^>]*)>", text, re.IGNORECASE | re.DOTALL):
            attrs = self.parse_html_attrs(match.group(1))
            if not attrs.get("title", "").strip():
                self.error(f"{context}: iframe is missing a non-empty title.")

    def validate_post_link_target(self, context: str, target: str) -> None:
        if target.startswith(("http://", "https://", "mailto:", "tel:", "#")):
            return
        parts = urllib.parse.urlsplit(target)
        if parts.netloc:
            return
        path = urllib.parse.unquote(parts.path)
        if path.startswith("/assets/"):
            if not (ROOT / path.lstrip("/")).is_file():
                self.error(f"{context}: link points to a missing asset ({target}).")
        elif path.endswith("/") or path in ("", "/"):
            if parts.fragment and re.search(r"\s", parts.fragment):
                self.error(f"{context}: link fragment contains whitespace ({target}).")
        # Other internal paths are checked after the build output is parsed.

    def load_pages(self) -> None:
        html_files = sorted(self.site.rglob("*.html"))
        if not html_files:
            self.error(f"No built HTML pages found in {self.site}.")
            return
        for path in html_files:
            rel = path.relative_to(self.site).as_posix()
            raw = path.read_text(encoding="utf-8", errors="replace")
            parser = PageParser()
            try:
                parser.feed(raw)
                parser.close()
            except Exception as exc:  # pragma: no cover - defensive
                self.error(f"{rel}: HTML parse failed: {exc}")
                continue
            ids_seen = set()
            duplicate_ids = set()
            for identifier in parser.ids:
                if identifier in ids_seen:
                    duplicate_ids.add(identifier)
                ids_seen.add(identifier)
            self.pages[rel] = {
                "raw": raw,
                "parser": parser,
                "ids": ids_seen,
                "duplicates": duplicate_ids,
            }

    def norm_slug(self, value: str) -> str:
        return re.sub(r"[^a-z0-9]+", "", value.lower())

    def map_post_pages(self) -> None:
        built: dict[str, list[str]] = {}
        for rel in self.pages:
            if re.match(r"^\d{4}-\d{2}-\d{2}-.+/index\.html$", rel):
                built.setdefault(self.norm_slug(rel[: -len("/index.html")]), []).append(rel)
        for stem, info in self.post_sources.items():
            matches = built.get(self.norm_slug(stem), [])
            if len(matches) != 1:
                self.error(f"{info['context']}: could not map source post to one built page ({matches}).")
                continue
            rel = matches[0]
            if rel in self.posts:
                self.error(f"Multiple posts map to built page {rel}.")
            self.posts[rel] = info
            self.source_pages[rel] = info["source"]
        mapped = set(self.posts)
        for matches in built.values():
            for rel in matches:
                if rel not in mapped:
                    self.error(f"Built post page has no matching source post: {rel}")

    def validate_required_files(self) -> None:
        required = [
            "index.html", "aboutme/index.html", "tags/index.html", "404.html",
            "guides/index.html", "topics/index.html", "projects/index.html", "privacy/index.html",
            "feed.xml", "sitemap.xml", "assets/data/searchcorpus.json",
            "assets/css/site.css", "assets/js/site.js", "assets/js/analytics.js",
            "assets/js/simple-jekyll-search.min.js",
            "assets/img/share-default.png", "ads.txt",
        ]
        for rel in required:
            if not (self.site / rel).is_file():
                self.error(f"Required build output is missing: {rel}")
        for rel in ("vendor", "vendor/bundle", "scripts", "docs", "screenshots", "Gemfile", "Gemfile.lock", "README.md", "_config_ci.yml"):
            if (self.site / rel).exists():
                self.error(f"Build output contains a path that must be excluded: {rel}")
        for rel in SMOKE_PAGES.values():
            if rel not in self.pages:
                self.error(f"Smoke-check page is missing from the build: {rel}")

    def validate_source_map_and_lengths(self) -> None:
        if not self.ads.get("client") or not self.ads.get("page_in_article_slot") or not self.ads.get("post_related_slot"):
            self.error("_config.yml must define ads.client, ads.page_in_article_slot, and ads.post_related_slot.")
        if not self.site_description:
            self.error("_config.yml must define a non-empty description.")
        if not self.default_share_image.startswith("/"):
            self.error("_config.yml default_share_image must be a site path.")
        if not (ROOT / self.default_share_image.lstrip("/")).is_file():
            self.error(f"Default share image does not exist: {self.default_share_image}")
        elif not self.default_share_dimensions:
            self.error(f"Default share image must be a readable PNG: {self.default_share_image}")
        if not self.ads.get("client"):
            return
        missing = sorted(set(self.posts) - set(self.pages))
        if missing:
            self.error(f"Post pages were not built for: {', '.join(missing[:5])}")
        for rel, info in self.posts.items():
            if rel not in self.pages:
                continue
            page = self.pages[rel]
            if 'og:type" content="article"' not in page["raw"]:
                self.error(f"{rel}: post page is missing og:type=article.")

    def validate_page(self, rel: str) -> None:
        page = self.pages[rel]
        raw = page["raw"]
        parser: PageParser = page["parser"]
        context = rel

        if not raw.lstrip("\ufeff").lower().startswith("<!doctype html>"):
            self.error(f"{context}: document does not start with <!doctype html>.")
        if not parser.html_attrs or not parser.html_attrs[0].get("lang", "").strip():
            self.error(f"{context}: <html> is missing a non-empty lang attribute.")
        if not parser.titles or not parser.titles[0].strip():
            self.error(f"{context}: <title> is missing or empty.")
        elif self.site_title not in parser.titles[0]:
            self.error(f"{context}: <title> does not include the site title.")
        if len(parser.titles) > 1:
            self.error(f"{context}: multiple <title> elements found.")

        metas: dict[str, list[str]] = {}
        for meta in parser.metas:
            key = meta.get("name") or meta.get("property") or meta.get("http-equiv")
            if key:
                metas.setdefault(key.lower(), []).append(meta.get("content", ""))

        def meta(name: str) -> str:
            values = metas.get(name.lower(), [])
            return values[0] if values else ""

        for required_meta in ("description", "viewport", "og:title", "og:description", "og:image", "og:type", "og:url", "twitter:card", "twitter:title", "twitter:description"):
            values = metas.get(required_meta, [])
            if not values or not values[0].strip():
                self.error(f"{context}: missing or empty meta {required_meta}.")
            elif len(values) > 1:
                self.error(f"{context}: duplicate meta {required_meta} tags ({len(values)}).")
        if meta("description") and meta("og:description") and meta("description") != meta("og:description"):
            self.error(f"{context}: meta description and og:description differ.")
        if meta("description") and meta("twitter:description") and meta("description") != meta("twitter:description"):
            self.error(f"{context}: meta description and twitter:description differ.")
        if parser.titles and meta("og:title") and clean_text(meta("og:title")) != clean_text(parser.titles[0]):
            self.error(f"{context}: og:title does not match <title>.")
        if meta("author") == "":
            self.error(f"{context}: missing author meta tag.")

        canonical_links = [tag for tag in parser.link_tags if tag.get("rel", "").lower() == "canonical"]
        if len(canonical_links) != 1:
            self.error(f"{context}: expected one canonical link, found {len(canonical_links)}.")
        canonical = canonical_links[0].get("href", "") if canonical_links else ""
        if not canonical or not canonical.startswith(self.site_url):
            self.error(f"{context}: missing absolute canonical link.")
        if canonical and meta("og:url") and canonical != meta("og:url"):
            self.error(f"{context}: canonical and og:url differ ({canonical} != {meta('og:url')}).")

        # Expected source front matter drives description and image fallbacks.
        source = self.source_pages.get(rel)
        source_fm = None
        if source and source.is_file():
            source_fm, _ = split_front_matter(source.read_text(encoding="utf-8", errors="replace"))
            if source_fm and "__yaml_error__" in source_fm:
                self.error(f"{context}: source front matter has invalid YAML: {source_fm['__yaml_error__']}")
                source_fm = None

        def unquote_path(url: str):
            path = self.internal_path(url)
            return urllib.parse.unquote(path) if path else None

        expected_image = self.default_share_image
        if source_fm:
            image = ""
            for key in ("share-img", "cover-img", "thumbnail-img"):
                for candidate in iter_image_paths(source_fm.get(key)):
                    if isinstance(candidate, str) and candidate.strip():
                        image = candidate.strip()
                        break
                if image:
                    break
            if image:
                expected_image = image
        og_image = meta("og:image")
        og_image_path = unquote_path(og_image)
        if not og_image.startswith(self.site_url):
            self.error(f"{context}: og:image is not an absolute site URL ({og_image}).")
        elif og_image_path != urllib.parse.unquote(expected_image):
            self.error(f"{context}: og:image fallback mismatch; expected {expected_image}, got {og_image_path}.")
        if og_image_path:
            resolved = self.resolve_path(og_image_path)
            if resolved is None:
                self.error(f"{context}: og:image points to a missing local file ({og_image_path}).")
        if meta("og:image:alt") == "" or meta("twitter:image:alt") == "":
            self.error(f"{context}: share image alt text is missing.")
        if meta("twitter:image") != og_image:
            self.error(f"{context}: twitter:image does not match og:image.")
        if og_image_path and og_image_path.endswith(self.default_share_image):
            dims = self.default_share_dimensions
            if dims:
                if meta("og:image:width") != str(dims[0]) or meta("og:image:height") != str(dims[1]):
                    self.error(f"{context}: default share image must declare {dims[0]}x{dims[1]} dimensions.")
            else:
                self.error(f"{context}: cannot read dimensions of default share image {self.default_share_image}.")
            if meta("twitter:card") != "summary_large_image":
                self.error(f"{context}: default share image should use summary_large_image twitter card.")

        expected_description = None
        if source_fm:
            share_description = source_fm.get("share-description")
            subtitle = source_fm.get("subtitle")
            if isinstance(share_description, str) and share_description.strip():
                expected_description = share_description
            elif isinstance(subtitle, str) and subtitle.strip():
                expected_description = subtitle
            elif source_fm.get("layout") == "home" and self.site_description:
                expected_description = self.site_description
        if expected_description is not None:
            if clean_text(meta("description")) != clean_text(expected_description):
                self.error(f"{context}: meta description does not match front matter/site fallback.")

        if self.gtag and self.gtag not in raw:
            self.error(f"{context}: Google Analytics ID {self.gtag} is missing.")
        if "consent.cookiebot.com" in raw.lower() or "cookiebot" in raw.lower():
            self.error(f"{context}: Cookiebot must stay inactive in this release.")
        if re.search(r"(cdn\.jsdelivr\.net|unpkg\.com).*simple-jekyll-search", raw, re.IGNORECASE):
            self.error(f"{context}: Simple Jekyll Search must load from the vendored local copy.")

        self.validate_structure_a11y(rel, page)
        self.validate_ads(rel, page)
        self.validate_links(rel, page)
        self.validate_search(rel, page)

    def validate_structure_a11y(self, rel: str, page: dict) -> None:
        parser: PageParser = page["parser"]
        context = rel

        if len(page["duplicates"]) > 0:
            self.error(f"{context}: duplicate IDs: {', '.join(sorted(page['duplicates'])[:5])}.")
        for identifier in page["ids"]:
            if re.search(r"\s", identifier):
                self.error(f"{context}: ID contains whitespace: {identifier!r}.")

        h1s = [heading for heading in parser.headings if heading["level"] == 1]
        if len(h1s) != 1 or not h1s[0]["text"]:
            self.error(f"{context}: expected exactly one non-empty H1, found {len(h1s)}.")
        for heading in parser.headings:
            if not heading["text"]:
                self.error(f"{context}: empty heading h{heading['level']}.")
        for heading in parser.headings:
            if re.search(r"\s", heading["attrs"].get("id", "")):
                self.error(f"{context}: heading ID contains whitespace: {heading['attrs'].get('id')!r}.")

        mains = [attrs for tag, attrs in parser.elements if tag == "main"]
        if len(mains) != 1 or mains[0].get("id") != "main-content":
            self.error(f"{context}: expected one <main id=\"main-content\">, found {len(mains)}.")
        if not any(tag == "footer" for tag, _ in parser.elements):
            self.error(f"{context}: footer landmark is missing.")
        navs = [attrs for tag, attrs in parser.elements if tag == "nav"]
        if not navs or not any(attrs.get("aria-label", "").strip() for attrs in navs):
            self.error(f"{context}: navigation landmark is missing an aria-label.")

        for tag, attrs in parser.elements:
            tabindex = attrs.get("tabindex", "").strip()
            if tabindex and tabindex.lstrip("-").isdigit() and int(tabindex) > 0:
                self.error(f"{context}: positive tabindex found ({tabindex}).")
            identifier = attrs.get("id", "")
            for attr_name in ("aria-controls", "aria-labelledby", "aria-describedby"):
                for token in attrs.get(attr_name, "").split():
                    if token and token not in page["ids"]:
                        self.error(f"{context}: {attr_name} references missing id {token!r}.")
            if tag == "label" and attrs.get("for"):
                if attrs["for"] not in page["ids"]:
                    self.error(f"{context}: label for references missing id {attrs['for']!r}.")
            if tag in ("input", "select", "textarea"):
                if attrs.get("type", "").lower() == "hidden":
                    continue
                if "task-list-item-checkbox" in attrs.get("class", "").split():
                    continue
                has_label = (
                    attrs.get("aria-label", "").strip()
                    or attrs.get("aria-labelledby", "").strip()
                    or attrs.get("title", "").strip()
                    or (
                        attrs.get("id")
                        and any(
                            other_tag == "label" and other_attrs.get("for") == attrs.get("id")
                            for other_tag, other_attrs in parser.elements
                        )
                    )
                )
                if not has_label:
                    self.error(f"{context}: form control is missing an accessible label.")

        for icon in parser.icons:
            if not icon["in_hidden"]:
                self.error(f"{context}: icon <i> is missing aria-hidden=\"true\" or a hidden ancestor.")

        for link in parser.links:
            attrs = link["attrs"]
            if not attrs.get("href"):
                continue
            if attrs.get("aria-hidden", "").lower() == "true" or link.get("in_hidden"):
                continue
            if not link["text"] and not attrs.get("aria-label", "").strip() and not attrs.get("title", "").strip():
                self.error(f"{context}: link has no accessible name ({attrs.get('href', '')}).")
        for button in parser.buttons:
            attrs = button["attrs"]
            if button.get("in_hidden"):
                continue
            if not button["text"] and not attrs.get("aria-label", "").strip() and not attrs.get("title", "").strip():
                self.error(f"{context}: button has no accessible name.")
        for image in parser.images:
            attrs = image["attrs"]
            if "alt" not in attrs:
                self.error(f"{context}: <img> is missing alt ({attrs.get('src', '')}).")
            elif not attrs["alt"].strip():
                if attrs.get("aria-hidden", "").lower() != "true" and not image["in_hidden"] and not image["in_labeled_anchor"]:
                    self.error(f"{context}: decorative <img> with empty alt needs a hidden parent or labeled link ({attrs.get('src', '')}).")
        for iframe in parser.iframes:
            if not iframe.get("title", "").strip():
                self.error(f"{context}: <iframe> is missing a non-empty title ({iframe.get('src', '')}).")

        if rel == "index.html" or re.fullmatch(r"page\d+/index\.html", rel):
            cards = list(re.finditer(r"<picture>(.*?)</picture>", page["raw"], re.DOTALL))
            if not cards:
                self.error(f"{context}: home page has no <picture> post previews.")
            for match in cards:
                card = match.group(1)
                if 'type="image/webp"' not in card:
                    self.error(f"{context}: home post preview is missing a WebP <source>.")
                image_tag = re.search(r"<img\b[^>]*>", card)
                if not image_tag:
                    self.error(f"{context}: home post preview is missing an <img>.")
                    continue
                image_text = image_tag.group(0)
                for attr in ('loading="lazy"', 'decoding="async"', 'width="', 'height="'):
                    if attr not in image_text:
                        self.error(f"{context}: home post preview image is missing {attr}.")

        prev_level = 0
        for heading in parser.headings:
            if prev_level == 0 and heading["level"] != 1:
                self.error(f"{context}: first heading is h{heading['level']}, expected h1.")
            elif prev_level and heading["level"] > prev_level + 1:
                self.error(f"{context}: heading level jumps from h{prev_level} to h{heading['level']} ({heading['text'][:40]}).")
            prev_level = heading["level"]

        # Smoke pages get extra keyboard and landmark checks.
        if rel in SMOKE_PAGES.values():
            if not any(tag == "header" for tag, _ in parser.elements):
                self.error(f"{context}: header landmark is missing.")
            if not parser.links:
                self.error(f"{context}: no links found for skip-link check.")
            else:
                first_link = parser.links[0]
                if "skip-link" not in first_link["attrs"].get("class", "").split():
                    self.error(f"{context}: first link is not the skip link.")
                if first_link["attrs"].get("href") != "#main-content":
                    self.error(f"{context}: skip link must target #main-content.")
                if not first_link["text"]:
                    self.error(f"{context}: skip link has no text.")

    def validate_ads(self, rel: str, page: dict) -> None:
        raw = page["raw"]
        parser: PageParser = page["parser"]
        context = rel
        client = self.ads.get("client", "")
        page_slot = self.ads.get("page_in_article_slot", "")
        post_slot = self.ads.get("post_related_slot", "")
        if not client or not page_slot or not post_slot:
            return

        loader_scripts = [
            tag.get("src", "") for tag in parser.scripts
            if "pagead2.googlesyndication.com/pagead/js/adsbygoogle.js" in tag.get("src", "")
        ]
        ins_tags = [tag for tag in parser.ins if "adsbygoogle" in tag.get("class", "").split()]
        slots = [tag.get("data-ad-slot", "") for tag in ins_tags]
        if rel == "404.html":
            if loader_scripts or ins_tags or 'ad-slot' in raw:
                self.error(f"{context}: the 404 page must not load ad units or the AdSense script.")
            return
        if len(loader_scripts) != 1:
            self.error(f"{context}: AdSense loader script must appear once, found {len(loader_scripts)}.")
        elif f"client={client}" not in loader_scripts[0]:
            self.error(f"{context}: AdSense loader client does not match ads.client.")

        for tag in ins_tags:
            if tag.get("data-ad-client") != client:
                self.error(f"{context}: ad unit data-ad-client does not match ads.client.")
        asides = len(re.findall(r'<aside class="ad-slot"', raw))
        if asides != len(ins_tags):
            self.error(f"{context}: ad slot wrapper count ({asides}) does not match ad unit count ({len(ins_tags)}).")
        is_post = rel in self.posts or 'og:type" content="article"' in raw
        expected = [post_slot] if is_post else [page_slot]
        if slots != expected:
            self.error(f"{context}: ad slots {slots} do not match expected {expected}.")

    def validate_links(self, rel: str, page: dict) -> None:
        parser: PageParser = page["parser"]
        context = rel
        for tag, attrs in parser.elements:
            for attr_name in ("href", "src", "poster"):
                if attr_name not in attrs:
                    continue
                value = attrs[attr_name].strip()
                if not value:
                    if attr_name == "href" and tag in ("a", "area"):
                        self.error(f"{context}: empty href on <{tag}>.")
                    continue
                if attr_name == "href":
                    self.check_href(context, rel, value)
                else:
                    self.check_asset_url(context, value)
            if "srcset" in attrs:
                for candidate in attrs["srcset"].split(","):
                    url = candidate.strip().split()[0] if candidate.strip() else ""
                    if url:
                        self.check_asset_url(context, url)
            for attr_name, value in attrs.items():
                if attr_name.startswith("data-img-src-") and value.strip():
                    self.check_asset_url(context, value.strip())

    def check_asset_url(self, context: str, url: str) -> None:
        url = url.strip()
        if not url or url.startswith(("data:", "mailto:", "tel:", "javascript:")):
            return
        parts = urllib.parse.urlsplit(url)
        if parts.scheme in ("http", "https") or url.startswith("//"):
            if parts.netloc.lower() != self.site_netloc:
                return
            path = self.internal_path(url)
            if path is None:
                return
        else:
            if not url.startswith("/"):
                self.error(f"{context}: relative asset URL found ({url}).")
                return
            path = urllib.parse.unquote(parts.path)
            if self.baseurl and (path == self.baseurl or path.startswith(self.baseurl + "/")):
                path = path[len(self.baseurl):] or "/"
        resolved = self.resolve_path(path)
        if resolved is None:
            self.error(f"{context}: local asset is missing ({url}).")
        elif resolved.endswith(".html"):
            self.error(f"{context}: asset URL points to an HTML page ({url}).")

    def check_href(self, context: str, rel: str, url: str) -> None:
        if url in ("#",):
            return
        if url.startswith("#"):
            fragment = urllib.parse.unquote(url[1:])
            if fragment and fragment not in self.pages[rel]["ids"]:
                self.error(f"{context}: missing local anchor #{fragment}.")
            return
        parts = urllib.parse.urlsplit(url)
        if parts.scheme in ("mailto", "tel", "javascript", "data"):
            return
        if parts.scheme and parts.scheme not in ("http", "https"):
            return
        if parts.netloc:
            if parts.netloc.lower() != self.site_netloc:
                return
            path = self.internal_path(url)
        else:
            if not url.startswith("/"):
                self.error(f"{context}: relative or placeholder link found ({url}).")
                return
            path = urllib.parse.unquote(parts.path)
            if self.baseurl and (path == self.baseurl or path.startswith(self.baseurl + "/")):
                path = path[len(self.baseurl):] or "/"
        if path is None:
            self.error(f"{context}: could not resolve link ({url}).")
            return
        if path.startswith("/assets/") and not path.endswith(".html"):
            if self.resolve_path(path) is None:
                self.error(f"{context}: broken asset link ({url}).")
            return
        target = self.resolve_path(path)
        if target is None:
            self.error(f"{context}: broken internal link ({url}).")
            return
        if parts.fragment and target in self.pages:
            fragment = urllib.parse.unquote(parts.fragment)
            if fragment and fragment not in self.pages[target]["ids"]:
                self.error(f"{context}: broken link anchor {url} (no id {fragment!r} on {target}).")
        if target.endswith(".html") and target not in self.pages:
            self.error(f"{context}: link target was not parsed as a page ({url}).")

    def validate_search(self, rel: str, page: dict) -> None:
        parser: PageParser = page["parser"]
        context = rel
        trigger = [attrs for tag, attrs in parser.elements if tag == "button" and attrs.get("id") == "nav-search-link"]
        overlay = [attrs for tag, attrs in parser.elements if attrs.get("id") == "beautifuljekyll-search-overlay"]
        if not trigger and not overlay:
            return
        if len(trigger) != 1 or len(overlay) != 1:
            self.error(f"{context}: search trigger/overlay markup is incomplete.")
            return
        trigger_attrs = trigger[0]
        overlay_attrs = overlay[0]
        if trigger_attrs.get("aria-controls") != "beautifuljekyll-search-overlay":
            self.error(f"{context}: search trigger aria-controls is incorrect.")
        if trigger_attrs.get("aria-expanded") != "false":
            self.error(f"{context}: search trigger must start with aria-expanded=false.")
        if trigger_attrs.get("aria-haspopup") != "dialog":
            self.error(f"{context}: search trigger must start with aria-haspopup=dialog.")
        if overlay_attrs.get("role") != "dialog" or overlay_attrs.get("aria-modal") != "true":
            self.error(f"{context}: search overlay must be a modal dialog.")
        labeled_by = overlay_attrs.get("aria-labelledby", "")
        if not labeled_by or labeled_by not in page["ids"]:
            self.error(f"{context}: search dialog aria-labelledby is missing or unresolved.")
        if "hidden" not in overlay_attrs:
            self.error(f"{context}: search overlay must start hidden.")
        labels = [attrs for tag, attrs in parser.elements if tag == "label" and attrs.get("for") == "nav-search-input"]
        if not labels:
            self.error(f"{context}: search input label is missing.")
        inputs = [attrs for tag, attrs in parser.elements if tag == "input" and attrs.get("id") == "nav-search-input"]
        if not inputs:
            self.error(f"{context}: search input is missing.")
        close_buttons = [attrs for tag, attrs in parser.elements if tag == "button" and attrs.get("id") == "nav-search-exit"]
        if not close_buttons or not close_buttons[0].get("aria-label", "").strip():
            self.error(f"{context}: search close button needs an aria-label.")
        results = [attrs for tag, attrs in parser.elements if attrs.get("id") == "search-results-container"]
        if not results or results[0].get("aria-live") != "polite":
            self.error(f"{context}: search results list needs aria-live=polite.")
        local_scripts = [tag.get("src", "") for tag in parser.scripts if "simple-jekyll-search.min.js" in tag.get("src", "")]
        if len(local_scripts) != 1:
            self.error(f"{context}: vendored Simple Jekyll Search script must load once, found {len(local_scripts)}.")
        search_corpus = [tag.get("json", "") for tag in parser.scripts if tag.get("json")]
        if not any("searchcorpus.json" in value for value in search_corpus) and "searchcorpus.json" not in page["raw"]:
            self.error(f"{context}: search corpus reference is missing.")

    def validate_feed_and_sitemap(self) -> None:
        feed = self.site / "feed.xml"
        sitemap = self.site / "sitemap.xml"
        draft_patterns = [stem.lower() for stem in self.draft_stems]
        if feed.is_file():
            try:
                root = ET.fromstring(feed.read_text(encoding="utf-8"))
                channel = root.find("channel")
                if channel is None:
                    self.error("feed.xml has no channel.")
                else:
                    items = channel.findall("item")
                    if not items:
                        self.error("feed.xml has no items.")
                    for item in items:
                        link = (item.findtext("link") or "").strip()
                        if not link:
                            self.error("feed.xml has an item without a link.")
                            continue
                        if any(pattern in link.lower() for pattern in draft_patterns):
                            self.error(f"feed.xml includes draft content: {link}")
                        path = self.internal_path(link)
                        if path is None or self.resolve_path(path) is None:
                            self.error(f"feed.xml item link does not resolve: {link}")
            except ET.ParseError as exc:
                self.error(f"feed.xml is not valid XML: {exc}")
        if sitemap.is_file():
            try:
                root = ET.fromstring(sitemap.read_text(encoding="utf-8"))
                locs = [node.text.strip() for node in root.iter() if node.tag.endswith("loc") and node.text]
                if not locs:
                    self.error("sitemap.xml has no URLs.")
                for loc in locs:
                    if any(pattern in loc.lower() for pattern in draft_patterns):
                        self.error(f"sitemap.xml includes draft content: {loc}")
                    path = self.internal_path(loc)
                    if path is None or self.resolve_path(path) is None:
                        self.error(f"sitemap.xml URL does not resolve: {loc}")
            except ET.ParseError as exc:
                self.error(f"sitemap.xml is not valid XML: {exc}")

    def validate_search_corpus(self) -> None:
        corpus_path = self.site / "assets/data/searchcorpus.json"
        if not corpus_path.is_file():
            return
        try:
            entries = json.loads(corpus_path.read_text(encoding="utf-8"))
        except json.JSONDecodeError as exc:
            self.error(f"searchcorpus.json is not valid JSON: {exc}")
            return
        if not isinstance(entries, list) or not entries:
            self.error("searchcorpus.json must be a non-empty list.")
            return
        if len(entries) < sum(
            1 for info in self.posts.values()
            if not info.get("front_matter", {}).get("search_exclude")
        ):
            self.error(f"searchcorpus.json has {len(entries)} entries for searchable posts.")
        urls = set()
        for entry in entries:
            if not isinstance(entry, dict) or not entry.get("title") or not entry.get("url"):
                self.error("searchcorpus.json entry is missing title or url.")
                continue
            url = str(entry["url"])
            path = self.internal_path(url)
            if path is None or self.resolve_path(path) is None:
                self.error(f"searchcorpus.json URL does not resolve: {url}")
            else:
                if path == "/404.html":
                    self.error("searchcorpus.json must not include /404.html.")
                urls.add(urllib.parse.unquote(path).rstrip("/"))
        for rel, info in self.posts.items():
            url_path = "/" + rel[:-len("index.html")]
            fm = info.get("front_matter", {})
            if fm.get("search_exclude"):
                if url_path.rstrip("/") in urls:
                    self.error(f"searchcorpus.json must exclude post marked search_exclude: {url_path}")
                continue
            if url_path.rstrip("/") not in urls:
                self.error(f"searchcorpus.json is missing post: {url_path}")
            if rel not in self.pages and rel != "index.html":
                self.error(f"Post is not built: {rel}")
        raw = corpus_path.read_text(encoding="utf-8").lower()
        for stem in self.draft_stems:
            if stem.lower() in raw:
                self.error(f"searchcorpus.json includes draft content: {stem}")

    def validate_data_files(self) -> None:
        known_urls = {"/" + rel[:-len("index.html")] if rel.endswith("index.html") else "/" + rel for rel in self.posts}
        featured_path = ROOT / "_data/featured.yml"
        topics_path = ROOT / "_data/topics.yml"
        projects_path = ROOT / "_data/projects.yml"
        cluster_ids: set[str] = set()
        if topics_path.is_file():
            doc = _load_yaml_many([topics_path.read_text(encoding="utf-8")])[0]
            if isinstance(doc, dict) and "__yaml_error__" not in doc:
                for cluster in doc.get("clusters", []) or []:
                    cid = cluster.get("id")
                    if not cid:
                        self.error("_data/topics.yml: cluster missing id.")
                    else:
                        cluster_ids.add(cid)
            else:
                self.error("_data/topics.yml: invalid YAML.")
        if featured_path.is_file():
            doc = _load_yaml_many([featured_path.read_text(encoding="utf-8")])[0]
            if isinstance(doc, dict) and "__yaml_error__" not in doc:
                primary = doc.get("primary") or {}
                if primary.get("url") and primary["url"] not in known_urls:
                    self.error(f"_data/featured.yml: primary.url does not match any post: {primary['url']}")
                for group in ("essential", "recommended"):
                    for entry in doc.get(group, []) or []:
                        url = entry.get("url", "")
                        if url not in known_urls:
                            self.error(f"_data/featured.yml: {group} url does not match any post: {url}")
                        cid = entry.get("cluster")
                        if cid and cluster_ids and cid not in cluster_ids:
                            self.error(f"_data/featured.yml: unknown cluster id {cid!r} for {url}")
                for url in doc.get("excluded_from_curated", []) or []:
                    if url not in known_urls:
                        self.error(f"_data/featured.yml: excluded_from_curated url does not match any post: {url}")
            else:
                self.error("_data/featured.yml: invalid YAML.")
        summaries_path = ROOT / "_data/summaries.yml"
        if summaries_path.is_file():
            doc = _load_yaml_many([summaries_path.read_text(encoding="utf-8")])[0]
            if isinstance(doc, dict) and "__yaml_error__" not in doc:
                for url, summary in doc.items():
                    if url not in known_urls:
                        self.error(f"_data/summaries.yml: url does not match any post: {url}")
                    elif not isinstance(summary, str) or not summary.strip():
                        self.error(f"_data/summaries.yml: summary must be a non-empty string for {url}")
            else:
                self.error("_data/summaries.yml: invalid YAML.")
        if projects_path.is_file():
            doc = _load_yaml_many([projects_path.read_text(encoding="utf-8")])[0]
            if isinstance(doc, list):
                for entry in doc:
                    gurl = entry.get("guide_url", "")
                    if gurl and gurl not in known_urls:
                        self.error(f"_data/projects.yml: guide_url does not match any post: {gurl}")
                    repo = entry.get("repository", "")
                    if not repo.startswith("https://github.com/"):
                        self.error(f"_data/projects.yml: invalid repository URL: {repo}")
            else:
                self.error("_data/projects.yml: invalid YAML (expected list).")

    def validate_json_ld(self) -> None:
        pattern = re.compile(r'<script\s+type="application/ld\+json"\s*>(.*?)</script>', re.DOTALL | re.IGNORECASE)
        for rel, page in sorted(self.pages.items()):
            fm = self.posts.get(rel, {}).get("front_matter", {})
            excluded = bool(fm.get("noindex") or fm.get("search_exclude"))
            blocks = pattern.findall(page["raw"])
            if excluded:
                if blocks:
                    self.error(f"{rel}: page marked noindex/search_exclude should not emit JSON-LD.")
                continue
            if rel != "404.html" and not rel.startswith("page") and not blocks:
                self.error(f"{rel}: missing JSON-LD structured data.")
            for idx, block in enumerate(blocks, start=1):
                try:
                    data = json.loads(block)
                except json.JSONDecodeError as exc:
                    self.error(f"{rel}: JSON-LD block {idx} is invalid JSON: {exc}")
                    continue
                if data.get("@context") != "https://schema.org":
                    self.error(f"{rel}: JSON-LD block {idx} missing @context=https://schema.org.")

    def validate_smoke_pages(self) -> None:
        for label, rel in SMOKE_PAGES.items():
            if rel not in self.pages:
                self.error(f"Smoke page {label} is missing: {rel}")
        if "index.html" in self.pages:
            raw = self.pages["index.html"]["raw"]
            tags_links = re.findall(r'href="/tags#([^"]+)"', raw)
            for fragment in tags_links:
                if re.search(r"\s", urllib.parse.unquote(fragment)):
                    self.error(f"index.html: tag link fragment contains whitespace: {fragment!r}")
        for rel in SMOKE_PAGES.values():
            if rel not in self.pages:
                continue
            raw = self.pages[rel]["raw"]
            for href in re.findall(r'href="[^"]*/tags#([^"]+)"', raw):
                if re.search(r"\s", urllib.parse.unquote(href)):
                    self.error(f"{rel}: tag link fragment contains whitespace: {href!r}")

    def run(self) -> int:
        self.load_metadata()
        self.validate_posts()
        self.load_pages()
        self.map_post_pages()
        self.validate_required_files()
        self.validate_source_map_and_lengths()
        for rel in sorted(self.pages):
            self.validate_page(rel)
        self.validate_feed_and_sitemap()
        self.validate_data_files()
        self.validate_json_ld()
        self.validate_smoke_pages()
        self.validate_search_corpus()

        if self.warnings:
            print(f"WARNINGS ({len(self.warnings)}):")
            for message in self.warnings[:40]:
                print(f"  - {message}")
        if self.errors:
            print(f"ERRORS ({len(self.errors)}):")
            for message in self.errors[:200]:
                print(f"  - {message}")
            if len(self.errors) > 200:
                print(f"  ... and {len(self.errors) - 200} more")
            print(f"Validation failed: {len(self.errors)} error(s), {len(self.warnings)} warning(s).")
            return 1
        print(f"Validation passed: {len(self.pages)} HTML pages, {len(self.posts)} posts, {len(self.warnings)} warning(s).")
        return 0


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--site", default=str(ROOT / "_site"), help="Built site directory")
    parser.add_argument("--baseurl", default=None, help="URL base path used for the build")
    args = parser.parse_args()
    site = Path(args.site)
    if not site.is_absolute():
        site = ROOT / site
    if not site.is_dir():
        print(f"Built site directory not found: {site}", file=sys.stderr)
        return 2
    baseurl = args.baseurl
    if baseurl is None:
        ci_config = ROOT / "_config_ci.yml"
        if ci_config.is_file():
            ci_doc = _load_yaml_many([ci_config.read_text(encoding="utf-8")])[0]
            baseurl = str(ci_doc.get("baseurl", "") or "") if isinstance(ci_doc, dict) else ""
        else:
            baseurl = ""
    return Validator(site, baseurl).run()


if __name__ == "__main__":
    raise SystemExit(main())
