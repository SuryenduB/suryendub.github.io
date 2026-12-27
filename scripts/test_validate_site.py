#!/usr/bin/env python3
"""Regression tests for the site validator's documented front-matter forms."""

from __future__ import annotations

import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import validate_site as validator  # noqa: E402


class FrontMatterTests(unittest.TestCase):
    def test_documented_yaml_forms(self) -> None:
        sample = (
            "---\n"
            "title: Test\n"
            "subtitle: >-\n"
            "  Folded subtitle\n"
            "  continues here\n"
            'cover-img: ["/assets/img/a.png" : "Caption A", "/assets/img/b.png"]\n'
            'thumbnail-img: ""\n'
            'tags: ["Foo, Bar", Baz]\n'
            "---\n"
            "Body\n"
        )
        front_matter, body = validator.split_front_matter(sample)
        self.assertEqual(front_matter["subtitle"], "Folded subtitle continues here")
        self.assertEqual(front_matter["tags"], ["Foo, Bar", "Baz"])
        self.assertEqual(front_matter["thumbnail-img"], "")
        self.assertEqual(
            list(validator.iter_image_paths(front_matter["cover-img"])),
            ["/assets/img/a.png", "/assets/img/b.png"],
        )
        self.assertEqual(body, "Body\n")

    def test_empty_scalar_and_null_values(self) -> None:
        front_matter, _ = validator.split_front_matter("---\nsubtitle:\nthumbnail-img: \"\"\n---\n")
        self.assertIsNone(front_matter["subtitle"])
        self.assertEqual(front_matter["thumbnail-img"], "")
        self.assertEqual(list(validator.iter_image_paths(front_matter["thumbnail-img"])), [""])

    def test_invalid_yaml_reports_error(self) -> None:
        front_matter, _ = validator.split_front_matter("---\ntitle: [unclosed\n---\n")
        self.assertIn("__yaml_error__", front_matter)

    def test_missing_front_matter(self) -> None:
        front_matter, body = validator.split_front_matter("# No front matter\n")
        self.assertIsNone(front_matter)
        self.assertEqual(body, "# No front matter\n")

    def test_yaml_loader_preserves_top_level_list(self) -> None:
        loaded = validator._load_yaml_many(["- id: sample\n  title: Repo\n"])[0]
        self.assertIsInstance(loaded, list)
        self.assertEqual(loaded[0]["id"], "sample")

    def test_validate_json_ld_catches_invalid_json(self) -> None:
        v = validator.Validator(Path("."), "")
        v.pages = {
            "bad.html": {"raw": '<script type="application/ld+json">{not json}</script>'},
            "good.html": {"raw": '<script type="application/ld+json">{"@context":"https://schema.org","@type":"WebSite"}</script>'},
        }
        v.validate_json_ld()
        self.assertTrue(any("bad.html" in e and "invalid JSON" in e for e in v.errors))
        self.assertFalse(any("good.html" in e for e in v.errors))


if __name__ == "__main__":
    unittest.main()
