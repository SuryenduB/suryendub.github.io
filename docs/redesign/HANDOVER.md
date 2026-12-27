# Handover — MIM And Beyond Redesign

**Classification: READY FOR REVIEW**
(Deployment requires explicit owner approval after review; nothing has been
committed, pushed, or deployed.)

- Date: 2026-12-27
- Branch: `redesign/identity-engineering-portfolio`
- Base commit: `11100ed` (same as local `master` and `origin/master` at resume)
- Worktree state: uncommitted modifications and new files; `_posts/` unchanged;
  6 pre-existing untracked user files `assets/Screenshot 2026-*.png` preserved
  and excluded from the built site by `_config.yml`.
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
- **Remote-side rollback:** GitHub Pages legacy branch build will rebuild from
  reverted `master`; no separate deployment configuration was added.
