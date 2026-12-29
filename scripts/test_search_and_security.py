#!/usr/bin/env python3
"""Regression tests for search relevance, sample exclusion, security cleanup, and maintenance fixes."""

from __future__ import annotations

import json
import subprocess
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SITE = ROOT / "_site"


def _run_site_search(queries: list[str]) -> dict[str, list[dict]]:
    corpus_path = SITE / "assets" / "data" / "searchcorpus.json"
    site_js_path = ROOT / "assets" / "js" / "site.js"
    node_script = """
const fs = require('fs');
const vm = require('vm');
const corpus = JSON.parse(fs.readFileSync(process.argv[1], 'utf8'));
const code = fs.readFileSync(process.argv[2], 'utf8');
const queries = JSON.parse(process.argv[3]);

const noopEl = () => ({
  addEventListener() {},
  removeEventListener() {},
  setAttribute() {},
  getAttribute() { return null; },
  hasAttribute() { return false; },
  querySelector() { return null; },
  querySelectorAll() { return []; },
  classList: { add() {}, remove() {}, contains() { return false; } },
  style: {},
  parentElement: null,
  parentNode: { insertBefore() {} },
  appendChild() {},
  hidden: true,
});

const sandbox = {
  console,
  setTimeout,
  clearTimeout,
  Promise,
  Node: { DOCUMENT_POSITION_PRECEDING: 2 },
  document: {
    getElementById() { return null; },
    querySelector() { return null; },
    querySelectorAll() { return []; },
    addEventListener() {},
    removeEventListener() {},
    createElement: noopEl,
    body: { children: [], classList: { add() {}, remove() {} }, appendChild() {}, removeChild() {} },
    documentElement: {},
    activeElement: null,
  },
  window: {
    location: { hash: '', pathname: '/' },
    addEventListener() {},
    removeEventListener() {},
    setTimeout,
    clearTimeout,
    matchMedia() { return { matches: false }; },
    getComputedStyle() { return { scrollMarginTop: '84px' }; },
  },
  navigator: {},
};
sandbox.window.document = sandbox.document;
vm.runInNewContext(code, sandbox);

const out = {};
for (const q of queries) {
  out[q] = sandbox.window.mimSearch.search(corpus, q, 12).map(item => ({
    title: item.title,
    url: item.url,
  }));
}
console.log(JSON.stringify(out));
"""
    proc = subprocess.run(
        ["node", "-e", node_script, str(corpus_path), str(site_js_path), json.dumps(queries)],
        capture_output=True,
        text=True,
        check=True,
    )
    return json.loads(proc.stdout)


class SiteAuditRegressionTests(unittest.TestCase):
    def test_required_search_queries_and_aliases(self) -> None:
        if not (SITE / "assets" / "data" / "searchcorpus.json").is_file():
            self.skipTest("_site/assets/data/searchcorpus.json not built")

        queries = [
            "password reset",
            "PIM role activation",
            "sign in error",
            "cross-tenant architecture",
            "Conditional Access",
            "SSPR",
            "authentication method",
            "MFA reset",
            "signin",
            "sign-in",
            "AADSTS",
            "cross-tenant",
            "multi-tenant",
        ]
        results = _run_site_search(queries)

        self.assertTrue(
            any("AuthenticationMethods" in r["url"] or "RoleActivation" in r["url"] for r in results["password reset"]),
            f"Unexpected results for 'password reset': {results['password reset']}",
        )
        self.assertTrue(
            any("SignInEveryTimeRoleActivation" in r["url"] for r in results["PIM role activation"]),
            f"Unexpected results for 'PIM role activation': {results['PIM role activation']}",
        )
        self.assertGreater(len(results["sign in error"]), 0, "Expected results for 'sign in error'")
        self.assertTrue(
            any("cross-sync" in r["url"] for r in results["cross-tenant architecture"]),
            f"Unexpected results for 'cross-tenant architecture': {results['cross-tenant architecture']}",
        )
        self.assertGreaterEqual(len(results["Conditional Access"]), 3, "Expected >= 3 results for 'Conditional Access'")

        for alias in ("SSPR", "authentication method", "MFA reset", "signin", "sign-in", "AADSTS", "cross-tenant", "multi-tenant"):
            self.assertGreater(len(results[alias]), 0, f"Expected results for alias '{alias}'")

    def test_sample_post_excluded_from_search_and_json_ld(self) -> None:
        corpus_path = SITE / "assets" / "data" / "searchcorpus.json"
        if not corpus_path.is_file():
            self.skipTest("_site not built")
        corpus = json.loads(corpus_path.read_text(encoding="utf-8"))
        self.assertFalse(any("sample-markdown" in e.get("url", "") for e in corpus))

        sample_html = (SITE / "2020-02-28-sample-markdown" / "index.html").read_text(encoding="utf-8")
        self.assertNotIn("Bill Smith", sample_html)
        self.assertNotIn("cdn.mathjax.org", sample_html)
        self.assertNotIn('application/ld+json', sample_html)

    def test_powershell_connector_sanitized(self) -> None:
        src = (ROOT / "_posts" / "2024-03-01-Powershell-Connector-for-EntraID.md").read_text(encoding="utf-8")
        self.assertNotIn("74D0E3DCA57D73E89D7019244B2255D1", src)
        self.assertNotIn("C0B3B05DB3903768410F4B0AD4EC7BE3", src)
        self.assertNotIn("D6E791D528C893BC8B32EDDA0FD2A8F7", src)
        self.assertNotIn("trial-8839557-admin.okta.com", src)
        self.assertNotIn('Write-DebugLog "$responseJSON"', src)
        self.assertIn("Security notice", src)

    def test_terraform_post_updated_from_retired_v3_actions(self) -> None:
        src = (ROOT / "_posts" / "2023-11-09-ca-zero-trust-terraform.md").read_text(encoding="utf-8")
        self.assertNotIn("uses: actions/upload-artifact@v3", src)
        self.assertNotIn("uses: actions/download-artifact@v3", src)
        self.assertIn("actions/upload-artifact@v4", src)
        self.assertIn("actions/download-artifact@v4", src)


if __name__ == "__main__":
    unittest.main()
