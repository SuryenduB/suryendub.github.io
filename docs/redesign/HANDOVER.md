# Handover — MIM And Beyond Redesign

**Classification: DEPLOYED + POST-REVIEW EDITORIAL ITERATION**
(The original redesign was merged and pushed to `master` at `2481f45`;
the editorial fixes below are applied in the working tree on `master`.)

- Date: 2026-12-27
- Branch: `master` (HEAD `2481f45` at start of the post-review iteration)
- Historical base commit for the redesign: `11100ed`
- Worktree state: post-review editorial fixes on `master`; 6 pre-existing
  untracked user files `assets/Screenshot 2026-*.png` preserved and excluded
  from the built site by `_config.yml`.
- No new packages/dependencies added to `Gemfile`, no remote theme change, no
  remote GA4/AdSense configuration change, no deployment workflow added.

## 1. What changed

### Positioning and structure
- Site subtitle/description now positions MIM And Beyond as **Microsoft Identity
  Engineering, Governance & Automation** while retaining the name, domain,
  theme pin, and all historical content.
- Navbar is now **Guides · Topics · Projects · About · Search**; Octocat logo
  image removed from brand position (`title-img` unset so wordmark displays).
- Four engineering pillars and six content clusters defined in `_data/topics.yml`
  by mapping existing tags case-insensitively; no historical post was edited.

### Homepage and discovery
- `_layouts/home.html` renders, on page 1 only, a concise hero, existing
  `/2023-02-09-cross-sync/` featured guide, domain/topic cards, six essential
  guides from `_data/featured.yml`, latest posts, ads slot, and author card.
- Pagination `/page2/`..`/page5/` preserved.
- New pages:
  - `/guides/` — curated featured/essential/recommended guides + chronological
    archive (`guides/index.md`).
  - `/topics/` — six topic clusters with counts and links (`topics/index.md`).
  - `/projects/` — 4 verified reachable GitHub repositories linked from
    published guides with companion guide links and status labels
    (`projects/index.md`, `_data/projects.yml`).
  - `/privacy/` — plain-language hosting, analytics, ads, comments, CDN, search
    notice (`privacy/index.md`).
- `/aboutme/` refreshed with portrait, four focus areas, selected guides/project
  links, and contact/GitHub/LinkedIn actions using verified `_config.yml` data.

### Article experience
- Clean editorial header with breadcrumbs, metadata, legacy-terminology note,
  and framed cover diagram with metadata dimensions where available
  (`_includes/header.html`).
- Accessible sticky/collapsible TOC generated from rendered H2/H3 headings
  (`_includes/article/toc.html`, `assets/js/site.js`).
- Code language labels and copy controls with `Copied` / `Copy failed` feedback
  and status text, Clipboard API with `execCommand` fallback
  (`assets/js/site.js`, `assets/css/site.css`).
- Wide tables wrapped as keyboard-focusable labeled scroll regions; wide code
  blocks scroll horizontally.
- Related guides via explicit `related_posts` or deterministic cluster/tag
  matching, self excluded (`_includes/article/related-posts.html`), plus
  topic/pillar linking (`_includes/post-cluster.html`).
- Callout styles (`.box-note`, `.box-warning`, `.box-error`, `.box-success`)
  and print stylesheet added.

### SEO, feed, sitemap, search
- Single JSON-LD module `_includes/structured-data.html` emits valid structured
  data on 61/62 built pages (all except `/404.html`).
- Pagination page titles include ` - Page N`; descriptions normalized and
  escaped; canonical/`og:url` verified.
- Search corpus extended to 56 built entries (50 posts + 6 pages), all resolving.
- Existing RSS feed and sitemap preserved and verified; base URLs/canonicals
  remain on `https://suryendub.github.io`.

### Analytics
- `_includes/gtag.html` now suppresses GA4 completely on local/dev hosts
  (`localhost`, loopback, `*.localhost`, `*.local`, `file:`) and under Do Not
  Track / Global Privacy Control, setting `window.__mimGaDisabled` and reason.
- `assets/js/analytics.js` adds a safe no-op `window.mimTrackEvent`, delegated
  events documented in `ANALYTICS.md`, once-only scroll thresholds, and never
  records clipboard/code text, raw search query, or PII. It fails silently when
  GA is absent/blocked.
- `/privacy/` and `docs/redesign/ANALYTICS.md` document behavior; remote GA4
  settings were left untouched.

### Authoring and documentation
- `docs/AUTHORING.md` updated with new front-matter fields (`last_reviewed`,
  `difficulty`, `related_posts`, `eyebrow`), curation data files, analytics
  guard/event helper, and repository listing rules.
- `docs/redesign/` holds baseline, design, content strategy, SEO, analytics,
  testing, decisions, skills, progress, plan, and this handover.

### Files changed
Modified tracked files (14):
`_config.yml`, `_includes/head.html`, `_includes/header.html`,
`_includes/nav.html`, `_layouts/home.html`, `_layouts/post.html`, `aboutme.md`,
`assets/css/site.css`, `assets/data/searchcorpus.json`, `assets/js/site.js`,
`docs/AUTHORING.md`, `index.html`, `scripts/test_validate_site.py`,
`scripts/validate_site.py`.

New project files (all untracked, not committed):
`_data/featured.yml`, `_data/projects.yml`, `_data/topics.yml`,
`_includes/article/{related-posts,toc}.html`,
`_includes/{commentbox,footer,gtag,post-cluster,structured-data}.html`,
`_includes/homepage/{author-card,domains,essential-guides,featured-guide,hero,latest-posts}.html`,
`assets/js/analytics.js`, `guides/index.md`, `projects/index.md`,
`privacy/index.md`, `topics/index.md`, and `docs/redesign/*`.
Pre-existing untracked user screenshots (6) remain untouched and are excluded
from `_site`.

### Direct review fixes
Sub-agent delegation was unavailable (`Free usage limit reached: Connect a
provider or subscribe to OpenCode Go...`), so review was direct two-axis
self-review (Standards + Spec) by the same agent. Verified defects found and
fixed:

1. Homepage pagination wrapper had `sr-only-focusable`, hiding "Page 1 of 5 /
   Older posts" until focus; removed while keeping `container-md`.
2. About page portrait duplicated `loading`/`decoding` attributes because
   `_layouts/page.html` prepends them; removed manual attributes from
   `aboutme.md`.
3. `/projects/` listed `terraform-azuread-application`, which returned HTTP 404;
   removed from data and corrected project metadata (`share-description`
   removed "app governance" claim) and docs.
4. `docs/redesign/CONTENT-STRATEGY.md` tag table did not match
   `_data/topics.yml`; reconciled exactly (added existing tags `api`,
   `networking` to cloud-iam; removed nonexistent `claims`/`private access`).
5. Stale/overstated docs corrected (`SKILLS.md`, `PROGRESS.md`, `TESTING.md`,
   `SEO.md`, `DECISIONS.md`, `BASELINE.md`, `PLAN.md`, `ANALYTICS.md`) and this
   handover created.
6. Final verification rerun after doc-only edits; reconciled measured counts in
   docs (`TESTING.md`, `HANDOVER.md`, `PROGRESS.md`, `SEO.md`): internal links
   `2,746` (including `999` fragment links), external links `494`, baseline
   screenshots `13` PNGs, refreshed build/test timings and audit timestamp.

## 2. Skills used (honest record)

See `SKILLS.md` for the full matrix. Summary:
- Available skill catalog included `code-review`, `documentation-writer`,
  `codebase-design`, `domain-modeling`, `tdd`, `simplify`,
  `chrome-devtools-cli`, `chrome-devtools`, `ui-test`; no dedicated
  Jekyll/Liquid, axe/WCAG, Lighthouse/CWV, GA4, or Search Console skill existed.
- No `skill` loader invocation or independent sub-agent review is claimed.
  Sub-agent attempt failed with the free-usage limit message above.
- Work was performed directly with repository tools, shell, local Chrome 159
  over a custom Node 24 CDP harness, Python/Ruby checks, and manual review.
- `lighthouse`, `axe`, and a `chrome-devtools` CLI binary were not installed.

## 3. Verification evidence

All commands run from repository root. Full details in `TESTING.md`.

### Build, validator, unit tests
```bash
PATH="/usr/local/opt/ruby@3.3/bin:$PATH" BUNDLE_PATH=vendor/bundle \
  JEKYLL_ENV=production bundle exec jekyll build --trace
# exit 0, done in 8.212 seconds

python3 scripts/validate_site.py --site _site
# Validation passed: 62 HTML pages, 50 posts, 0 warning(s).

python3 -m unittest discover -s scripts -p 'test_*.py' -v
# Ran 6 tests in 0.872s — OK
```

### URL preservation and metadata
- Baseline URLs: 58 in `docs/redesign/url-inventory-baseline.txt`; **0 missing**.
- New URLs (4): `/guides/`, `/privacy/`, `/projects/`, `/topics/`.
- Built HTML pages: 62 (50 posts + 5 pagination + 3 baseline utility + 4 new).
- Internal `<a>` links checked: 2,746 (2,621 to built HTML pages + 125 to
  `/feed.xml`, including 999 fragment links, same- and cross-page); broken: 0;
  missing anchors: 0; broken local asset references: 0.
- External `<a>` links present: 494 (not fetched by static audit).
- Canonical/`og:url` errors: 0; missing descriptions/titles: 0; duplicate IDs: 0;
  duplicate HTML attributes: 0.
- Duplicate `<title>`: 1 known pair (two Custom Claims Provider posts),
  preserved owner decision.
- JSON-LD: valid on 61 pages (50 `BlogPosting`, 60 `BreadcrumbList`,
  10 `WebPage`, 1 `WebSite`, 1 `Person`); `/404.html` intentionally has none.
- Sitemap: 61 URLs (all built pages except `/404.html`); 57/58 baseline URLs in
  sitemap plus 4 new. Feed: 20 items, 20 `dc:creator`.
- Search corpus: 56 entries, 0 unresolved.
- Repository reachability checked 2026-12-26: four listed repos HTTP 200;
  `terraform-azuread-application` HTTP 404 and omitted; companion post untouched.

### Browser audit (Chrome CDP)
- Report: `screenshots-final/audit-report.json`, timestamp
  `2026-12-27T01:28:01.600Z`, Chrome `159.0.8154.113`.
- 62 routes, 184 route/viewport checks, **0 failures**, 23 screenshots.
- All 62 routes at `390x844` and `1440x900`; 12 representative routes also at
  `320x700`, `375x812`, `768x1024`, `1024x768`, `1280x800`; all 50 posts covered.
- Max horizontal overflow `0` px; H1 count `1`; broken local images `0`;
  runtime exceptions `0`.
- Skip link focus/outline/target verified; search dialog/mobile menu focus
  trap, inert background, Escape/focus restoration, XSS escaping verified.
- Code copy buttons: success and simulated-failure feedback verified; TOC
  anchors/scroll/sticky/collapsed mobile verified; wide table region verified;
  blocked CommentBox degrades without exceptions; print and reduced-motion
  rules verified.
- Production-host HTTPS simulation: single gtag script/config, expected events
  fire once each, no non-whitelisted/no raw query or code `dataLayer` keys.
- DNT and GPC: full suppression (no script/dataLayer/config/events); removing
  override restores normal loading.

### Screenshots
- Final 23 PNGs + `audit-report.json`:
  `/Users/macbookpro/.gemini/antigravity/brain/78e6e3e8-2992-4b38-b3ab-adf9cc20a9fe/scratch/screenshots-final/`
  - `404-1440.png`, `about-1440.png`, `about-390.png`, `aws-1440.png`,
    `cross-sync-1440.png`, `cross-sync-390.png`, `dir-ext-1440.png`,
    `dir-ext-390.png`, `guides-1440.png`, `guides-390.png`, `home-1440.png`,
    `home-390.png`, `page2-1440.png`, `powershell-1440.png`,
    `powershell-390.png`, `powershell-code-1440.png`, `powershell-code-390.png`,
    `powershell-toc-1440.png`, `privacy-1440.png`, `projects-1440.png`,
    `tags-1440.png`, `topics-1440.png`, `topics-390.png`.
  - `page2-1440.png` is viewport-only; others full-page as captured.
- Baseline 13 PNGs + report: sibling `screenshots-baseline/` directory.
- These live in session scratch outside Git; copy them out if long-term
  retention is required.
- Manual inspection covered homepage desktop/mobile, guides, projects, topics,
  about, article/header/copy/TOC states, and baseline comparison.

## 4. Limitations and unverified items

- **Browser coverage:** only local Chrome `159.0.8154.113` tested. Firefox and
  WebKit/Safari were not tested.
- **Automated audit tools:** `lighthouse` and axe-core CLI were not installed;
  no Lighthouse scores or full axe audit are claimed. Contrast was computed
  from CSS tokens (`--site-text` 15.68:1, link 7.23:1, muted 6.72:1 on white;
  strong border 4.64:1 white / 4.32:1 surface) and interaction/keyboard checks
  ran via CDP.
- **CI/deployment:** GitHub Actions has not run on this uncommitted branch;
  remote GA4 DebugView, Search Console, and GitHub Pages live deployment were
  not verified (intentionally not deployed).
- **Inherited post content:** all 50 `_posts/` files are unchanged. Lazy-loaded
  local images in untouched long posts lack intrinsic dimensions, causing
  layout growth as they load (observed on
  `/2024-03-01-Powershell-Connector-for-EntraID/`: `article.scrollHeight`
  33,047 → 36,869 px in audit). Scroll threshold events still fired once after
  images settled. Not rewritten to avoid altering articles.
- **Duplicate title:** two Custom Claims Provider posts retain identical titles
  by owner decision; canonical/redirect choice remains open.
- **Reporting:** owner-supplied historical GA4 dashboard figures were treated
  only as signals; no traffic/bounce figures are published in site content.
- **Review independence:** no independent sub-agent review due to usage limit;
  direct self-review only.

## 5. Owner decisions required before deployment

1. Review this branch diff and approve any commit/merge/deployment.
2. Review EU/EEA/UK consent/CMP obligations for GA4 + AdSense (no banner active;
   Cookiebot remains inactive; remote GA4 settings unchanged).
3. Decide whether to select GA4 key events later (`github_click`,
   `contact_click`, `article_scroll_90` suggested; do not mark all events).
4. Decide whether to later differentiate or canonicalize the two identical
   Custom Claims Provider post titles (both currently preserved).
5. Decide whether to restore/list `terraform-azuread-application` only if it
   becomes publicly reachable again and verified.
6. Optionally run Search Console investigation and post-deploy GA4 DebugView
   checks using `SEO.md` and `ANALYTICS.md`.

## 6. Deployment steps (only after explicit approval)

1. Review `git status`, `git diff`, and `docs/redesign/*`; run the build,
   validator, and unit tests locally or via CI.
2. Commit the reviewed changes on `redesign/identity-engineering-portfolio` and
   merge to `master` (no workflow deploy step; GitHub Pages legacy branch build
   publishes `master` root).
3. Confirm CI green build/validator/tests and Pages deployment on
   `https://suryendub.github.io/`.
4. Spot-check live `/`, `/guides/`, `/topics/`, `/projects/`, `/privacy/`,
   `/aboutme/`, `/2023-02-09-cross-sync/`, `/feed.xml`, `/sitemap.xml`, and a
   sample legacy post; confirm canonical/`og:url` and no localhost GA hits.
5. Follow `ANALYTICS.md` DebugView checks and `SEO.md` Search Console plan; do
   not alter remote GA4 settings without owner action.

## 7. Rollback

- **Before merging (current state, uncommitted):** switch back to `master`
  (`git checkout master`) and, if desired, remove only the new design files
  listed above. **Do not run broad `git clean -fd`** — it would delete the 6
  pre-existing untracked user files `assets/Screenshot 2026-*.png`. Keep a copy
  of any docs/redesign notes needed before discarding.
- **After committing on the branch but before merge:** `git checkout master`
  and delete/ignore the branch; `master` remains at `11100ed`.
- **After merge:** revert the merge with `git revert -m 1 <merge-sha>` (or
  revert the individual commit). No historical posts were deleted or renamed,
  so revert restores the previous layouts/assets without URL loss.

## 8. Post-review editorial iteration (2026-12-27)

Applied after the live-site review of the deployed redesign (`8/10 — keep this
redesign`), focused on editorial quality and verification rather than another
visual overhaul:

1. **P0 generated-text residue removed:** deleted the unintended sentence
   `Here's the Table of Contents (TOC) for the provided document:` from
   `_posts/2024-08-02-VPC-Router.md` and the similar generated sentence plus a
   duplicated paragraph from
   `_posts/2023-09-06-Just-In-Time-Access-To-Application-Admin-Using-MicrosoftEntraID-PIM.md`.
   Confirmed 0 occurrences in `_site/`, including meta descriptions, RSS, and
   the search corpus.
2. **Editorial freshness without manufactured dates:** published a genuinely new
   article, `_posts/2026-12-27-entra-lifecycle-workflows-as-code.md`, verified
   against current Microsoft Graph v1.0 Lifecycle Workflows documentation
   (least-privilege permissions, workflow versions, preview mode, reporting).
   Added an honest archive-status note to the homepage's "Recent engineering
   notes" section, explaining that most guides date from 2020–2024 and that
   `Reviewed` dates appear only where technical content was genuinely checked.
3. **Selective `last_reviewed` metadata:** added `last_reviewed: 2026-12-27` and
   concise review notes to two evergreen essential guides after checking current
   Microsoft Learn docs:
   `/2023-02-09-cross-sync/` (cross-tenant sync portal names, licensing,
   auto-redemption, group/cross-cloud additions) and
   `/2024-02-08-directory-extension-attribute/` (Graph `extensionProperty`
   creation, five-definitions-per-app and 100-values-per-object limits). Both
   emit `dateModified` in JSON-LD and a `Reviewed` date in the article header.
4. **Homepage editorial balance:** added `home_latest` to `_data/featured.yml`
   and rewired `_includes/homepage/latest-posts.html` to render an explicit
   identity-focused selection (new 2026 guide + four 2024 Microsoft identity
   posts, no AWS networking concentration). Full chronological ordering remains
   intact on `/guides/` and `/page2/`–`/page5/`. `_layouts/home.html` archive
   lead now states that the archive includes cloud/AWS labs.
5. **Terminology and branding:** visible topic labels already used modern
   Microsoft Entra ID naming; historical tags and legacy-post terminology were
   intentionally preserved. Added modern terms to `_config.yml` `keywords`
   while keeping `azuread` for historical search. Removed the visible
   "Powered by Beautiful Jekyll" footer line; upstream attribution remains in
   the `_layouts/base.html` source comment.
6. **Projects depth:** enriched all four entries in `_data/projects.yml` with
   `architecture`, `contribution`, and `artifacts` verified against the public
   GitHub file listings and READMEs, and updated `projects/index.md` plus
   `assets/css/site.css` to display them. All four repository URLs returned
   HTTP 200 on 2026-12-27.
7. **Validator and docs:** `scripts/validate_site.py` now validates
   `_data/featured.yml: home_latest` URLs; `docs/AUTHORING.md` documents
   `home_latest` and the honest use of `last_reviewed`.

### Post-review verification (2026-12-27)

- Production build: `exit 0`, 8.829 s. Validator:
  `Validation passed: 64 HTML pages, 51 posts, 0 warning(s)`. Unit tests:
  `Ran 6 tests ... OK`.
- URL preservation: 0 of 58 baseline URLs missing. Canonical tags: 64/64.
  JSON-LD: 63 blocks, 0 invalid, `dateModified` on the 2 reviewed guides.
  Sitemap: 63 URLs; feed: 20 items; search corpus: 57 entries, 0 unresolved.
- Browser audit (local Chrome `159.0.8154.113` over CDP, 10 routes x 3
  viewports = 30 checks): 0 horizontal overflow, 0 broken local images, 1 H1
  per page, skip link and labeled nav present, 0 runtime exceptions.
- Interactions: search dialog opens, focuses input, returns 10 results for
  "provisioning", closes with Escape; mobile menu opens and closes; TOC links
  on long posts resolve to rendered headings (22/22, 9/9, 8/8); code copy
  buttons and keyboard-focusable table scroll regions present on code-heavy
  posts.
- Local static-server timings: homepage DCL 322 ms / load 385 ms; long post
  DCL 237 ms / load 1034 ms.

### Deep accessibility, search, and performance verification (2026-12-27)

Follow-up verification closed the remaining review gaps with axe-core 4.10.3
and Lighthouse 12.8.2 (local Chrome 159.0.8154.113, local static server; field
Core Web Vitals from live production traffic are still not available):

- **Search relevance (7 queries):** `cross-tenant synchronization` → featured
  cross-sync guide; `Maester HRProvisioningTests` → HR provisioning testing
  guide; `Conditional Access Terraform` → CA Zero Trust Terraform guide and
  federated-credentials guide; `Lifecycle Workflows` → new 2026 article;
  `directory extension attributes` → Directory Extension Attributes guide;
  `AWS VPC peering` → VPC Peering guide; nonsense query → 0 results.
- **Keyboard-only workflow:** first Tab reaches "Skip to main content" with a
  solid visible focus outline; Enter moves focus to `#main-content`. Enter on
  the search trigger opens `role="dialog" aria-modal="true"`, focuses the
  input, and sets `inert` on background siblings; Tab/Shift+Tab stay inside
  the dialog; Escape closes it, clears `inert`, and restores focus to the
  trigger; Enter on a result link navigates to that article.
- **Screen-reader semantics (Chrome Accessibility tree):** 1 banner, 5
  navigation regions, 1 main, 1 contentinfo; `role="note"` on legacy/review
  notes; 0 unnamed links; `aria-live="polite"` on search results and copy
  status; proper H1→H2→H3 hierarchy.
- **axe-core WCAG 2.0/2.1 A + AA across all 64 built pages:** initially found
  color-contrast failures in upstream Pygments token colors against the local
  `#f4f6f9` code surface, an untitled CommentBox iframe, and unlabeled
  kramdown task-list checkboxes. Fixed in `assets/css/site.css` (AA-compliant
  token colors, `.highlight pre.lineno`, inline red override),
  `_includes/commentbox.html` (accessible iframe title), and `assets/js/site.js`
  (checkbox `aria-label`). Final result: **64/64 pages, 0 violations**.
- **Lighthouse 12.8.2 (mobile simulation, 4 representative routes):**
  accessibility 100, best practices 100, SEO 100 on all four, 0 failed binary
  audits. Performance 70–81 (home 72, new article 81, guides 81, projects 74);
  LCP 3.8–5.4 s, CLS 0–0.028, TBT 80–220 ms. Reserving space for the
  in-article fluid ad on utility pages (`_layouts/page.html`, `.page-ad-slot`
  CSS) reduced `/projects/` CLS from 0.28 to 0 and raised its performance
  score from 61 to 74. Repeated runs vary with live third-party ad/CDN
  responses; these are local measurements, not field Core Web Vitals.
  **Superseded in §9:** the blanket 280/300 px reservation created visible
  blank bands when ads did not fill, so §9 replaces it with collapsed-by-default
  ad slots.
- **Remote-side rollback:** GitHub Pages legacy branch build will rebuild from
  reverted `master`; no separate deployment configuration was added.

## 9. Post-deployment accuracy and UX iteration (Phase 14)

Addressed the second live-site review (8.5/10) of deployment `96dd084`:

- **GitHub Actions authentication fixed (P1)** in
  `_posts/2026-12-27-entra-lifecycle-workflows-as-code.md`: removed the
  unresolvable `microsoft/setup-msgraph-powershell@v1` action and the incorrect
  `Connect-MgGraph -Identity` calls in both `plan` and `apply`. The examples now
  install `Microsoft.Graph.Authentication`, obtain a Graph token via
  `az account get-access-token --resource-type ms-graph`, and pass it to
  `Connect-MgGraph -AccessToken`. The prose explains GitHub OIDC via
  `azure/login@v2`, why `-Identity` does not apply, and the required Graph
  application permissions and admin consent for the service principal.
- **Drift detection strengthened (P2):** the reconciliation snippet now builds
  a normalized `Get-WorkflowFingerprint` covering category, description,
  `isEnabled`, trigger type/attribute/offset, scope type/rule, and ordered tasks
  with `isEnabled`, `continueOnError`, display name, and normalized arguments.
  It is explicitly scoped as a narrow guard over declared properties, not a
  full reconciliation engine; `isSchedulingEnabled` remains a post-preview
  tenant promotion. `Prefer: include-unknown-enum-members` is sent on reads.
- **Editorial accuracy (P2):** the Pester example is explicitly labelled a
  Joiner/Leaver starter, with `mover`/`extensibility` and the evolvable-enum
  header documented; the 100-vs-50 workflow-count discrepancy between
  Microsoft's Graph/"What are lifecycle workflows?" docs and the ID Governance
  licensing fundamentals page is flagged, with the lower figure recommended for
  planning. Added authoritative references.
- **Cross-Tenant Synchronization breadcrumb (P2):** body navigation now uses
  current **Microsoft Entra ID** labels and *Automatically redeem invitations
  with the tenant*, while explicitly noting the legacy Azure AD / Preview labels
  visible in the original screenshots. Historical title/tags are unchanged.
- **Ad-space blank bands fixed (P1):** removed `.page-ad-slot` from
  `_layouts/page.html` and the blanket 280/300 px `min-height` from
  `assets/css/site.css`. Ad slots initially stayed collapsed by default and
  revealed only when AdSense set `data-ad-status="filled"`. **Superseded in
  §10:** a hidden unit may not fill, so slots are now visible during the
  request and collapse only on an unfilled response.
- **LCP optimization:** the homepage featured-guide hero image in
  `_includes/homepage/featured-guide.html` is no longer `loading="lazy"` and now
  carries `fetchpriority="high"`; Lighthouse identified it as the LCP element.

**Verification (local production build, 64 pages, 51 posts, 0 validator
warnings, 6 unit tests):** PowerShell snippets parse with 0 syntax errors and
the fingerprint detects trigger/continueOnError changes while tolerating
argument reordering; GitHub Actions YAML parses; all edited rendered HTML
verified. Browser checks across 6 routes × 2 viewports show 0 px ad-slot height
with no horizontal overflow, and clean About/homepage screenshots with no blank
bands. axe-core 4.10.3: 0 violations on 7 representative routes. Lighthouse
12.8.2: A11y 100, SEO 100, Best Practices 96 (`errors-in-console` from live
third-party ad requests), home LCP improved from 8.1 s to 4.5–5.7 s, CLS 0–0.028
(remaining home CLS traced to Google Fonts swap, not ads). Field Core Web Vitals
remain unmeasured; live filled-ad CLS should be checked via Search Console /
CrUX after deployment.

## 10. Re-review corrective iteration (Phase 15)

Addressed the third live-site review (9/10) of deployment `4df278f`:

- **Workflow hydration fixed (P1):** `GET /identityGovernance/lifecycleWorkflows/workflows`
  returns only summary properties and supports `$expand` for `createdBy` /
  `lastModifiedBy` only, so `executionConditions` and `tasks` are absent. The
  reconciliation snippet in `_posts/2026-12-27-entra-lifecycle-workflows-as-code.md`
  now lists summaries for `displayName` matching, then calls
  `GET /workflows/{id}` (which expands `tasks` by default) with the
  `Prefer: include-unknown-enum-members` header before fingerprinting.
  `Get-WorkflowFingerprint` throws an explicit "not hydrated" error if passed a
  summary object.
- **Fingerprint refinements (P2):** tasks are ordered by `executionSequence`
  when present (falling back to array order for desired JSON), the sequence is
  included in the normalized fingerprint, and task `category` is included after
  normalizing Graph's multi-valued values (`joiner,leaver`) against the
  workflow category. Prose and references updated with the list/get/task docs.
- **AdSense loading fixed (P1):** `.ad-slot` is visible by default so AdSense
  can request and render an ad. The documented `ins.adsbygoogle[data-ad-status="unfilled"]`
  rule hides unfilled units, extended to the parent `.ad-slot` so margins
  collapse, plus `unfill-optimized` for accounts with "Fill empty in-page ads"
  enabled.

**Verification:** PowerShell snippets parse with 0 errors. A realistic harness
using Microsoft's documented list-summary shape and hydrated `GET` response
confirms: hydrated workflow matches desired JSON, summary-only input throws the
hydration error, trigger / task-sequence / `continueOnError` / argument /
task-category changes are all detected, the reconciliation loop issues list GET
then hydrated GET with the Prefer header, and returns OK on match. Ad-state
browser tests confirm: before response `display:block` (not hidden, script
blocked), unfilled → `display:none` height 0, simulated filled → `display:block`
250 px with 28 px margins, `unfill-optimized` → `display:none`. Build: 64 pages,
51 posts, validator 0 warnings, 6 unit tests; axe-core 0 violations on 7 routes.
Lighthouse 12.8.2: A11y/BP/SEO 100, home perf 71 LCP 6.3 s CLS 0.028, article
perf 76 LCP 4.2 s CLS 0, projects perf 67 CLS 0.315 during the unfilled
transition (the measured cost of keeping the unit visible until AdSense
responds; final state collapses to 0 px). Field Core Web Vitals remain
unmeasured; Google Fonts and filled-ad CLS remain the next performance items.

## 11. Editorial redesign (2026-12-28, local branch, uncommitted)

- Branch: `redesign/editorial-publication` from `master` at `dcb46b7`. No
  commit, push, merge or deploy. Pre-existing untracked nested clones
  `suryendub/` and `suryendub.github.io/` remain untouched and are excluded in
  `_config.yml`.
- Homepage is now an editorial publication layout: compact intro, chronological
  paginated feed with metadata and selective desktop thumbnails, and a desktop
  discovery sidebar (Featured guide, Start here, Topics, Archive); `home_latest`
  was removed and the six old homepage partials were deleted. `/guides/` now
  carries the curated lists plus the complete year-grouped archive.
- Design layer: `assets/css/site.css` rewritten around design tokens (Lora +
  Open Sans, navy accent, amber focus ring, 4rem fixed header, 50rem main
  column, 72rem container). Article TOC, copy-code, tables, callouts, related
  posts, pager, comments, print/reduced-motion and all JS, ads, GA4/analytics,
  CommentBox, search and SEO includes are unchanged in behaviour.
- Verification (local): production build 64 HTML pages / 51 posts / 6 pagination
  pages; validator 0 warnings; 6 unit tests OK; responsive audit 15 routes × 7
  viewports = 105 checks with 0 overflow and one H1 each; axe-core 0 violations
  on 13 desktop + 10 mobile routes; search, mobile menu, skip link, TOC and copy
  interactions pass; `scripts/screenshots.cjs` produces 26 PNGs.
- Artefacts: reference captures and baseline/final screenshots under
  `screenshots/editorial/{reference,baseline,final}/` (gitignored). Full
  specification, iteration reports and limitations: `EDITORIAL.md`;
  `DESIGN.md` now describes the current editorial system.
- Auditor follow-up fixes: reset the upstream negative `.navbar-collapse`
  margins below 1200px (Search aligns with the content column at 992–1199px and
  the open mobile menu stays inside the 20px gutter), add hidden "articles" text
  to sidebar counts, move the reading-time formula into
  `_includes/read-time.html`, remove unused button/list CSS rules, and correct
  the screenshot inventory in `EDITORIAL.md`.
- Second review follow-up (Standards + Spec): the article header now shares
  `_includes/read-time.html` (rounded up) with feed/curated lists; `.page-content`
  prose defaults use `:where()` so component titles/meta/descriptions render as
  designed; `/tags/` entry and chip rules are scoped under `#full-tags-list` /
  `.tag-index`; feed and `/guides/` summaries use new `_includes/post-summary.html`
  (with `_data/summaries.yml` override); Recommended deep dives show topic labels
  and descriptions; covers are decorative by default with optional `cover-alt`;
  the homepage ad slot sits below both columns; the TOC column is 15rem; active
  nav emits `aria-current` on articles; `/404.html` uses the shared header;
  unused `feed_show_excerpt`/`feed_show_tags` config keys removed; `DESIGN.md`,
  `AUTHORING.md`, `POST_TEMPLATE.md` and `EDITORIAL.md` corrected. Re-verified:
  build 64 pages, validator 0 warnings, 6 unit tests, axe 13 desktop + 10 mobile
  routes 0 violations, 36 Playwright style/overflow checks pass, 26 screenshots
  regenerated.
- Third review follow-up (Standards + Spec): the search corpus excludes
  `/404.html` by URL again (57 entries; validator rejects it); reading time uses
  `divided_by: 200.0 | ceil` (the 400-word EC2 SSM post reads 2 min); `/tags/`
  headings reset the prose bottom border and padding; `.about-intro
  p:not(.about-links)` restores the 16px link-row margin; `aria-current="page"`
  is limited to exact pages while an article's Guides parent uses
  `aria-current="true"`; `post-summary.html` is the single owner of summary
  decoding and escaping (callers print its output directly), parses `<p>` with
  attributes via `</p>` chunks, and `_data/summaries.yml` has six curated
  overrides; `AGENTS.md`/`README.md` now document the decorative
  cover policy consistently; the validator rejects non-string summary values
  and `cover-alt`; the `topics-nav` placement is recorded and "complete archive"
  wording is now "chronological archive" (two legacy 2020 samples omitted as at
  `master`). Re-verified: build 64 pages, validator 0 warnings, 6 unit tests,
  36 regression + 21 focused Playwright checks pass, axe 13 desktop + 10 mobile
  routes 0 violations, 26 screenshots regenerated. Stale README curation
  wording, the old `aria-current="page"` note and the page-1 reading-time list
  were corrected; the summary include owns entity decoding and escaping.
