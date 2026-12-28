# Redesign Progress Log

Persistent log for resuming or reviewing this work. Branch
`redesign/identity-engineering-portfolio` is based on `11100ed` (`master` and
`origin/master` at resume time). Work is uncommitted; nothing was pushed or
deployed.

## Phase 1 — Discovery and Audit (Complete)
- Reconciled baseline: 58 built HTML URLs (`url-inventory-baseline.txt`),
  50 posts, 117 case-sensitive raw tag strings (108 distinct after lowercasing),
  and 5 `github.com/SuryenduB/*` repositories linked from `_posts/`.
- Audited pinned theme (`daattali/beautiful-jekyll@7286eb8`), layouts/includes,
  `_config.yml`, `Gemfile`, CI workflow, validator, SEO tags, feed/sitemap, and
  GA4 include.
- Captured baseline Chrome `159.0.8154.113` screenshots (`screenshots-baseline/`)
  showing Octocat brand image, AWS-heavy first page, white titles over diagrams,
  missing TOC/copy/JSON-LD/topic hubs, and unconditional localhost GA4.
- Did not edit any tracked file during baseline capture.

## Phase 2 — Architecture and Design (Complete)
- Wrote `PLAN.md`, `DESIGN.md`, `CONTENT-STRATEGY.md`, `SEO.md`, `ANALYTICS.md`,
  `TESTING.md`, `DECISIONS.md`, `SKILLS.md`, `BASELINE.md`, and `PROGRESS.md`.
- Locked seams: `_data/*.yml` editorial data, focused includes, existing layouts,
  local CSS/JS layers, no framework or dependency migration.

## Phase 3 — Theme Foundation (Complete)
- Unset `title-img` so the wordmark displays; simplified navbar to Guides,
  Topics, Projects, About, and Search; updated palette tokens and typography in
  `assets/css/site.css`; removed floating avatar from article/page headers;
  added print styles.

## Phase 4 — Homepage Redesign (Complete)
- Data-driven homepage (`_data/featured.yml`, `_data/topics.yml`, six
  `_includes/homepage/*` partials) with concise hero, featured existing
  `/2023-02-09-cross-sync/` guide (URL/content untouched), pillar/domain
  exploration, six curated essential guides, latest posts, and author card.
- Preserved pagination `/page2/`..`/page5/`, fixed pagination visibility in
  final review (removed `sr-only-focusable` that hid page controls until focus).

## Phase 5 — Article Experience (Complete)
- Clean editorial header with breadcrumbs, metadata, legacy-terminology note,
  and framed cover diagram (`_includes/header.html`); accessible sticky/details
  TOC (`_includes/article/toc.html`); code language labels and copy controls
  with success/failure feedback; scrollable code/tables; related guides
  (`_includes/article/related-posts.html`); callout styles.

## Phase 6 — Topic Discovery and Search (Complete)
- Added `/guides/` and `/topics/` pages; extended search corpus generation to
  include new utility pages/subtitles/tags, producing 56 built entries (50 posts
  + 6 pages), all resolving to built URLs. Basic search index markup updated
  with `jsonify` escaping.

## Phase 7 — Portfolio and Privacy (Complete)
- Elevated `/aboutme/` (portrait, focus areas, selected guides/projects links,
  contact actions); added `/privacy/` notice documenting hosting, GA4, AdSense,
  optional CommentBox, CDN assets, and local search.
- Added `/projects/` with only actually reachable repositories linked from
  published guides. Live check on 2026-12-26: four URLs returned HTTP 200;
  `terraform-azuread-application` returned HTTP 404 and was removed from
  `_data/projects.yml` and project metadata rather than shown as verified. The
  companion post remains untouched.

## Phase 8 — Technical SEO (Complete)
- Added `_includes/structured-data.html`: `WebSite` + `Person` on home,
  `BlogPosting` + `BreadcrumbList` on 50 posts, `WebPage` + `BreadcrumbList` on
  10 utility/archive pages; valid JSON-LD on 61/62 pages (404 intentionally
  excluded). Canonical/`og:url`, pagination titles/descriptions, RSS (20 items
  with `dc:creator`), and sitemap (61 URLs; 404 excluded) verified.
- Preserved the historical duplicate title between the two Custom Claims
  Provider posts as an owner decision (`SEO.md`, `DECISIONS.md`).

## Phase 9 — Analytics (Complete)
- Added host guard in `_includes/gtag.html` (skips loader/config on localhost,
  loopback, `*.localhost`, `*.local`, `file:`; disabled state reason recorded)
  and DNT/GPC suppression.
- Added `assets/js/analytics.js` delegated event helper for documented events;
  never sends clipboard/code contents, raw search query, or PII; fails silently
  when GA is absent/blocked. Updated `/privacy/` and `ANALYTICS.md`. Remote GA4
  settings were not changed.

## Phase 10 — Performance and Accessibility (Complete)
- Extended validator/tests for new pages, data files, and JSON-LD; verified
  contrast token pairs (body 15.68:1, link 7.23:1, muted 6.72:1, border strong
  4.64:1 white / 4.32:1 surface), reduced motion, print CSS, table regions,
  TOC anchors, and responsive layout. Fixed duplicate `loading`/`decoding`
  attributes on the About portrait by removing manual attributes from
  `aboutme.md` (page layout supplies lazy loading once).
- Verified 0 horizontal overflow across 7 viewports, 0 runtime exceptions, and
  0 broken local images in CDP audit.

## Phase 11 — Comprehensive QA (Complete)
- Production build succeeds; validator passes `62 HTML pages, 50 posts,
  0 warning(s)`; 6 unit tests pass (`OK`).
- Baseline URL preservation: 0 of 58 missing; 4 new pages (`/guides/`,
  `/privacy/`, `/projects/`, `/topics/`); sitemap 61 URLs (57 baseline in
  sitemap plus 4 new, `/404.html` excluded); feed 20 items.
- Static audit: 2,746 internal `<a>` links checked (2,621 built page targets +
  125 `/feed.xml`, including 999 fragment links), 0 broken, 0 missing anchors,
  0 duplicate IDs, 0 missing descriptions/titles, 0 canonical/`og:url` errors,
  0 duplicate attributes, only the documented duplicate post title.
- Deep Chrome CDP audit (2026-12-27T01:28:01.600Z, Chrome 159.0.8154.113):
  62 routes, 184 route/viewport checks, 0 failures, 23 screenshots; interaction,
  production-host GA, DNT/GPC, CommentBox-blocked, print, reduced-motion checks
  passed. Final verification rerun after documentation edits confirmed build,
  validator, tests, and audit results unchanged.
- Direct two-axis self-review completed; sub-agent delegation was unavailable
  (`Free usage limit reached`), so no independent second-agent review exists.

## Phase 12 — Handover (Complete)
- Reconciled docs with actual implementation and findings (`CONTENT-STRATEGY.md`
  tags match `_data/topics.yml`; decisions, baseline, analytics, SEO, testing,
  and authoring docs updated). Created `HANDOVER.md` with classification,
  evidence, limitations, owner decisions, deployment gate, and rollback.

Final state (Phase 1–12): **READY FOR REVIEW**. That branch was subsequently
merged and pushed to `master` (`2481f45`).

## Phase 13 — Post-review editorial iteration (Complete)
- Addressed the live-site review's remaining priorities without another visual
  overhaul: removed accidental generated-text residue from 2 posts, published a
  new Microsoft Graph Lifecycle Workflows-as-code article verified against
  current Learn docs, added honest archive-status framing on the homepage, and
  applied genuine `last_reviewed` metadata + review notes to 2 evergreen guides.
- Replaced the homepage's chronological "Latest engineering notes" feed with an
  explicit identity-focused editorial selection (`_data/featured.yml:
  home_latest`), leaving the full chronological archive unchanged.
- Removed the visible "Powered by Beautiful Jekyll" footer line; enriched all
  four Projects cards with verified architecture, contribution, and key-file
  details; expanded validator checks and `docs/AUTHORING.md`.
- Re-verified: build (64 HTML pages, 51 posts), validator (0 warnings), 6 unit
  tests, 0/58 baseline URLs missing, 64/64 canonicals, 63 valid JSON-LD blocks,
  63 sitemap URLs, 20 feed items, 57 search corpus entries, 30 route/viewport
  CDP checks with 0 overflow/exceptions, and working search, mobile menu, TOC,
  and code-copy interactions. Details in `HANDOVER.md` §8.
- Closed the remaining verification gaps: 7-query search relevance check, full
  keyboard-only workflow (skip link, dialog trap/Escape/focus restoration,
  result activation), Chrome Accessibility tree semantics, axe-core 4.10.3
  WCAG 2.0/2.1 A/AA across all 64 pages (0 violations after fixing syntax
  token contrast, CommentBox iframe title, and task-list checkbox labels), and
  Lighthouse 12.8.2 on 4 routes (A11y/BP/SEO 100; Perf 70–81; CLS 0–0.028
  after reserving ad space on utility pages).

## Phase 14 — Accuracy and blank ad-space fixes (Complete)
- Replaced the broken Graph PowerShell GitHub Actions example (`setup-msgraph-powershell@v1`,
  `Connect-MgGraph -Identity`) with `Install-Module Microsoft.Graph.Authentication`
  + `az account get-access-token --resource-type ms-graph` +
  `Connect-MgGraph -AccessToken` in both `plan` and `apply`, and documented the
  required Graph app permissions/admin consent and the `-Identity` distinction.
- Strengthened the reconciliation drift guard with a normalized
  `Get-WorkflowFingerprint` (trigger, scope, ordered tasks, arguments,
  `continueOnError`, category, `isEnabled`) plus
  `Prefer: include-unknown-enum-members`; explicitly qualified its scope.
- Qualified the Joiner/Leaver starter coverage (`mover`, `extensibility`) and
  Microsoft's conflicting 100-vs-50 workflow limits, with current references.
- Updated Cross-Tenant Synchronization portal breadcrumbs to Microsoft Entra ID
  while preserving historical screenshots/title context.
- Removed the blanket 280/300 px ad reservation from `_layouts/page.html` and
  `assets/css/site.css`; `.ad-slot` now collapses unless AdSense reports
  `data-ad-status="filled"`. Set `fetchpriority="high"` on the homepage's LCP
  hero image. Verified with PowerShell parser, YAML parser, Jekyll build,
  validator, unit tests, Playwright ad-height checks, axe-core, and Lighthouse.
  Details in `HANDOVER.md` §9. The ad-slot behaviour was superseded in Phase 15
  (hidden units may not fill).

## Phase 15 — Re-review corrective iteration (Complete)
- Fixed workflow hydration in the Lifecycle Workflows reconciliation snippet:
  list summaries are matched by `displayName`, then each existing workflow is
  hydrated with `GET /workflows/{id}` (tasks expanded by default) and the
  `Prefer: include-unknown-enum-members` header before fingerprinting. The
  fingerprint throws a clear "not hydrated" error if given a list summary.
- Refined the fingerprint: tasks ordered by `executionSequence` (falling back to
  array order for desired JSON), sequence included, and task `category`
  normalized against the workflow category.
- Corrected AdSense CSS: units stay visible during the request, then collapse
  only on `data-ad-status="unfilled"` (and `unfill-optimized`), with the rule
  applied to both `ins` and the parent `.ad-slot`.
- Verified with PowerShell parser and a realistic list+GET mock harness,
  browser ad-state tests (before response, unfilled, simulated filled,
  unfill-optimized), Jekyll build, validator, unit tests, axe-core, and
  Lighthouse. Details in `HANDOVER.md` §10.

## Phase 16 — Editorial publication redesign (hartiga.de-inspired, Complete locally)
- Branch `redesign/editorial-publication` from `master` (`dcb46b7`); work is
  uncommitted. Pre-existing nested clones `suryendub/` and `suryendub.github.io/`
  were excluded in `_config.yml` (not deleted) so the build stays at 64 HTML
  pages / 51 posts / 6 pagination pages with 0 validator warnings.
- Replaced the portfolio-style homepage (hero, featured card, domain cards,
  essential grid, latest selection, author card) with a compact intro, a
  chronological `paginator.posts` feed (10/page, metadata + selective desktop
  thumbnails), and a sidebar for Featured guide, Start here, Topics and Archive.
  Removed `home_latest` from `_data/featured.yml`, deleted six old homepage
  partials, and added `_includes/homepage/{intro,feed,discovery}.html`.
- Rewrote header, inner header, footer, `/guides/`, `/topics/`, `/projects/`,
  `/aboutme/`, `/tags/`, `/404.html`, `_layouts/home.html`, `_layouts/page.html`
  and `assets/css/site.css` (token-based editorial layer, Lora + Open Sans, navy
  accent, 50rem main column, fixed 4rem header). Article TOC, copy-code, tables,
  callouts, related posts, pager, comments include, print and reduced-motion are
  preserved. JS, ads, GA4, CommentBox, search corpus and SEO includes are
  unchanged.
- Iterations 1–7: baseline (35 PNGs) and reference captures (4 PNGs), header,
  homepage, discovery, articles, responsive audit (105 checks at 320–1440,
  0 overflow), critical review fixes (guides double rules, duplicate/one-word
  feed descriptions, mobile meta separators, footer link contrast). Updated
  `scripts/validate_site.py` (removed dead `home_latest`/hero checks) and
  `scripts/screenshots.cjs` (10 routes).
- Verification: production build OK; validator 64 pages / 0 warnings; 6 unit
  tests OK; `node scripts/screenshots.cjs` 26 PNGs; axe-core 0 violations on 13
  desktop + 10 mobile routes; search, mobile menu, skip link, TOC and copy
  interactions pass. Final screenshots in `screenshots/editorial/final/` (35
  PNGs). Details and limitations: `EDITORIAL.md`.
- Post-audit fixes after `freebuff-auditor`: reset the theme's negative
  `.navbar-collapse` margins below 1200px (Search aligns with the content edge
  at 992/1024/1199 and the open menu stays inside the gutter), added visually
  hidden "articles" to sidebar counts, extracted `_includes/read-time.html`,
  removed unused button/list CSS rules, and corrected the screenshot inventory
  in `EDITORIAL.md`.
- Second review fixes (Standards + Spec): shared `_includes/post-summary.html`
  for feed and `/guides/` descriptions (with `_data/summaries.yml` override),
  article header now uses `_includes/read-time.html`, `:where(.page-content)`
  prose scope so components win specificity, `/tags/` selectors scoped under
  `#full-tags-list` with chip margin reset, Recommended deep dives get topic
  labels and descriptions, covers decorative by default with optional
  `cover-alt`, homepage ad slot moved below both columns, 15rem TOC column,
  `aria-current` on article nav, `/404.html` uses the shared header, unused
  `feed_show_excerpt`/`feed_show_tags` removed, and docs corrected. Verified:
  build, validator, 6 unit tests, axe 13 desktop + 10 mobile routes 0
  violations, 36 Playwright style/overflow checks, 26 screenshots regenerated.
- Third review fixes (Standards + Spec): search corpus excludes `/404.html` by
  URL again (57 entries; validator rejects it), reading time uses `ceil`,
  `/tags/` headings have a single hairline, `.about-links` keeps its 16px top
  margin, article nav uses `aria-current="true"` for the Guides parent while
  exact pages use `"page"`, `post-summary.html` owns entity-decoding/escaping
  with six curated `_data/summaries.yml` overrides and `<p>`-attribute-safe
  parsing, cover policy
  matches across `AGENTS.md`/`README.md`/`AUTHORING.md`, validator checks summary
  and `cover-alt` types, and archive wording is "chronological". Verified:
  build, validator, 6 unit tests, 36 regression + 21 focused Playwright checks,
  axe 13 desktop + 10 mobile routes 0 violations, 26 screenshots regenerated.
  Audit follow-up: `post-summary.html` decodes entities and escapes output once
  (callers print it directly); stale `aria-current`, README curation and page-1
  reading-time lines corrected.
