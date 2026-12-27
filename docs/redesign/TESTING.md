# Testing and Verification Results

Verified on 2026-12-26/27 against the uncommitted branch
`redesign/identity-engineering-portfolio` at base commit `11100ed`. Commands
below were run from the repository root. Results are measured outputs from this
environment; unavailable checks are listed under limitations.

## 1. Automated build, validator, and unit tests

```bash
PATH="/usr/local/opt/ruby@3.3/bin:$PATH" BUNDLE_PATH=vendor/bundle \
  JEKYLL_ENV=production bundle exec jekyll build --trace
python3 scripts/validate_site.py --site _site
python3 -m unittest discover -s scripts -p 'test_*.py' -v
```

Measured results (final verification run on 2026-12-27 after all code, data,
and documentation edits):

- Production build: exit `0`, remote theme `daattali/beautiful-jekyll` resolved,
  completed in 8.212 seconds.
- Validator: `Validation passed: 62 HTML pages, 50 posts, 0 warning(s).`
- Unit tests: `Ran 6 tests in 0.872s` — `OK`. Covers YAML forms, empty/null
  values, invalid YAML, missing front matter, top-level YAML lists, and invalid
  JSON-LD detection.

## 2. URL preservation and static audit

Python HTML/XML audit over `_site/` after the final build:

| Check | Measured result |
| --- | --- |
| Built HTML pages | 62 (50 posts + 5 pagination + 3 baseline utilities + 4 new pages) |
| Baseline URLs missing | 0 of 58 (`/guides/`, `/privacy/`, `/projects/`, `/topics/` added) |
| Internal `<a>` links checked | 2,746 (2,621 to built HTML pages + 125 to `/feed.xml`, including 999 fragment links, same- and cross-page); 0 broken links; 0 missing anchors |
| Built local asset references checked | 0 broken (1,048 HTML-local references: images, srcset, scripts, stylesheets, icons; CSS `url()` targets also resolved) |
| External `<a>` links present (not fetched in static audit) | 494 |
| Duplicate element IDs | 0 pages |
| Missing `<meta name="description">` / `<title>` | 0 / 0 |
| Canonical or `og:url` errors | 0 (canonical matches expected `https://suryendub.github.io` path on non-404 pages) |
| Duplicate `<title>` | 1 pre-existing pair: the two Custom Claims Provider posts (owner decision, preserved) |
| Duplicate HTML attributes | 0 pages |
| JSON-LD | valid on 61 pages; none on `/404.html`; 0 invalid blocks |
| JSON-LD type counts | 50 `BlogPosting`, 60 `BreadcrumbList`, 10 `WebPage`, 1 `WebSite`, 1 `Person` |
| Sitemap | 61 `<loc>` entries; `/404.html` absent; 57/58 baseline URLs present (only 404 absent) + 4 new pages |
| RSS `feed.xml` | 20 `<item>` entries, 20 `<dc:creator>` entries |
| Search corpus (`_site/assets/data/searchcorpus.json`) | 56 entries (50 posts + 6 pages), 0 unresolved URLs |
| `/projects/` | 4 cards; 4 unique GitHub repository URLs |
| Homepage pagination | `.container-md` wrapper present, no `sr-only-focusable`, visible controls |
| About portrait | single `loading="lazy"` / `decoding="async"` pair from page layout; no duplicate attributes |
| Project repository reachability (2026-12-26) | 4 returned HTTP 200; `terraform-azuread-application` returned 404 and is omitted |

Built asset sizes: `assets/css/site.css` 50,245 bytes; `assets/js/site.js`
14,149 bytes; `assets/js/analytics.js` 4,883 bytes;
`assets/data/searchcorpus.json` 19,326 bytes; `feed.xml` 19,411 bytes;
`sitemap.xml` 8,167 bytes.

## 3. Deep browser audit (Chrome CDP)

Harness: `/private/var/folders/yn/kd7d4f2n0p92c7pfq8bc3mc40000gp/T/opencode/audit_deep.mjs`
run with `~/.nvm/versions/node/v24.20.0/bin/node` from the repository root.
It uses local `Google Chrome 159.0.8154.113` with zero npm dependencies.

Final report (`screenshots-final/audit-report.json`):
`2026-12-27T01:28:01.600Z` — **62 routes, 184 route/viewport checks, 0 failed,
23 screenshots**.

- Coverage: every one of 62 built routes at `390x844` and `1440x900` (124
  checks), plus 12 representative routes at `320x700`, `375x812`, `768x1024`,
  `1024x768`, and `1280x800`. All 50 posts included.
- Route assertions: horizontal overflow max `0` px; H1 count `1` on all pages;
  JSON-LD valid wherever present; broken local images `0`; route problems `0`.
- **Skip link:** detected, first Tab focus on skip link with 3px
  `rgb(180, 83, 9)` outline, target `#main-content` exists.
- **Search desktop:** opens, traps focus forward/backward in dialog with 4
  inert background regions, input focused, `aria-expanded="true"`, query
  `"Cross-Tenant"` returns 1 unique result to `/2023-02-09-cross-sync/`, XSS
  probe stays text (no injected image), Escape closes and restores trigger
  focus, local GA suppressed (`gaDisabled: true`, `trackOnLocal: false`).
- **Search mobile:** menu collapse plugin present, overlay opens, input
  focused, menu collapses on open, focus trap and close/focus restoration pass.
- **Copy controls:** 5 buttons rendered with language labels; Clipboard API
  success shows `Copied` / `Code copied to clipboard.` with clipboard matching
  source in the test environment; forced failure shows `Copy failed` /
  `Could not copy code automatically. Select and copy manually.`; buttons reset.
- **TOC:** desktop sticky/open with 22 links, all resolve, scroll padding
  `88px`, active hash works; mobile starts collapsed, opens, 22 links resolve,
  fits viewport (`tocRight` 375 on 390px viewport).
- **Tables:** 1 table wrapped in `role="region" tabindex="0"
  aria-label="Scrollable table"`, scrollable, 0 overflow.
- **Blocked CommentBox:** simulated unpkg block produces no exceptions and no
  CommentBox calls; homepage requests no CommentBox script.
- **Print CSS:** nav/footer/TOC hidden, article visible.
- **Reduced motion:** transition/animation durations `1e-05s`, scroll behavior
  `auto`.
- **Production-host HTTPS simulation (`https://suryendub.github.io`):** gtag
  script loads, one `config` (`G-WTK44QM5H0`, `anonymize_ip: true`), delegated
  interactions fire once on home (`topic_click`, `featured_article_click`,
  `github_click`, `rss_click`, `search_used`, `search_result_click`) and
  article (`related_article_click`, `code_copy`, `article_scroll_75`,
  `article_scroll_90`); `dataLayer` contains no non-whitelisted keys
  (`keyViolations: []`) and no raw search/code text.
- **DNT / GPC:** with `navigator.doNotTrack="1"` or
  `navigator.globalPrivacyControl=true`, GA4 script is not loaded, `gtag` is
  `undefined`, no `dataLayer`, 0 events and 0 config calls, disabled reason
  `dnt` or `gpc`; removing the override restores normal production loading
  (1 config).

## 4. Screenshots and manual inspection

- Final: 23 PNGs + `audit-report.json` in
  `/Users/macbookpro/.gemini/antigravity/brain/78e6e3e8-2992-4b38-b3ab-adf9cc20a9fe/scratch/screenshots-final/`
  (note: this is the session scratch directory outside Git; copy it if long-term
  retention is needed).
  Files: `404-1440.png`, `about-1440.png`, `about-390.png`, `aws-1440.png`,
  `cross-sync-1440.png`, `cross-sync-390.png`, `dir-ext-1440.png`,
  `dir-ext-390.png`, `guides-1440.png`, `guides-390.png`, `home-1440.png`,
  `home-390.png`, `page2-1440.png`, `powershell-1440.png`,
  `powershell-390.png`, `powershell-code-1440.png`, `powershell-code-390.png`,
  `powershell-toc-1440.png`, `privacy-1440.png`, `projects-1440.png`,
  `tags-1440.png`, `topics-1440.png`, `topics-390.png`.
- Baseline: 13 PNGs + `audit-report.json` in the sibling
  `screenshots-baseline/` directory captured before redesign changes.
- Manual visual inspection covered homepage desktop/mobile, guides, projects,
  topics, code-copy state, TOC state, and baseline comparisons. `page2-1440.png`
  is viewport-only (not full-page). Full-page captures scroll once to load
  below-the-fold lazy images (e.g. homepage author portrait) before capture.

## Limitations and unverified areas

- Only Chromium (`Chrome 159.0.8154.113`) was tested; Firefox and WebKit/Safari
  were not available.
- Lighthouse CLI, PageSpeed API, and axe-core were not installed; no Lighthouse
  scores or automated axe report are claimed. Contrast was computed from CSS
  tokens and keyboard/ARIA/overflow behavior tested in Chrome CDP.
- GitHub Actions CI was not run on this uncommitted branch; local commands
  mirror the CI build/validator/unit steps.
- Remote GA4 DebugView/Search Console and GitHub Pages deployment were not
  accessed; localhost and production-host simulation cannot prove remote GA4
  ingestion. Follow `ANALYTICS.md` and `SEO.md` after approved deployment.
- Inherited content limitation: lazy-loaded local images in untouched posts
  lack intrinsic dimensions (e.g. `/2024-03-01-Powershell-Connector-for-EntraID/`
  `article.scrollHeight` grew from 33,047 to 36,869 as images loaded during the
  audit). This is pre-existing post content and was not rewritten.
- Historical duplicate title between `/2024-01-05-Custom-Claims-Provider/` and
  `/2024-03-05-Azure-SPring-Clean-Custom-Claim-Provider/` remains by owner
  decision; both URLs preserved.
- No independent sub-agent review occurred (`Free usage limit reached`); review
  was direct self-review.
