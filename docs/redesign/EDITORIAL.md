# Editorial Redesign — Design Specification, Iterations and Verification

Date: 2026-12-28
Branch: `redesign/editorial-publication` (created from `master` at `dcb46b7`)
Status: implemented and verified locally; **not committed, pushed, merged or deployed**.
Scope: make MIM And Beyond look like an established independent technical
publication, inspired by the information hierarchy of <https://hartiga.de/>,
using the existing Jekyll + pinned Beautiful Jekyll remote theme stack only.

## 1. Constraints held

- Jekyll, pinned remote theme `daattali/beautiful-jekyll@7286eb8`, Liquid, CSS
  (`assets/css/site.css`), vanilla JS (`assets/js/site.js`, untouched), YAML data
  (`_data/`), GitHub Pages. No new gems, npm packages in the repository, framework,
  deployment workflow or upstream theme edits.
- All 51 published posts, their file names, front matter, URLs, tags and tag
  anchors are unchanged. `/guides/`, `/topics/`, `/projects/`, `/aboutme/`,
  `/privacy/`, `/tags/`, `/404.html`, `/page2/`–`/page6/`, RSS, sitemap, search
  corpus, canonical/OG/JSON-LD output are preserved.
- GA4 config/guard, `assets/js/analytics.js`, AdSense include/config/CSS and
  CommentBox include were not changed. `data-track`, `data-destination` and
  `data-topic-id` attributes are retained. Because the old homepage sections
  were replaced, `data-placement` values were renamed to match the new
  components: `hero`/`home-author` → `home-intro`, `home-primary` →
  `home-sidebar`, `home-primary-cta` → `home-sidebar-cta`, `home-essential` →
  `home-sidebar-guides`, `home-domains` → `home-sidebar`; new values are
  `home-feed` and `guides-primary-cta` (`guides-primary`, `guides-essential`,
  `guides-recommended`, `breadcrumb`, `article-header`, `related-heading`,
  `topics-nav`, `about`, `projects`, `projects-cta`, `footer` are unchanged).
  No secrets or personal data were added.

## 2. Reference analysis (hartiga.de)

Captured 2026-12-28 with headless Chrome to
`screenshots/editorial/reference/hartiga-{desktop,mobile,article,desktop-small}.png`.
Observed principles (not copied markup, CSS, assets, text or branding):

- Two-row compact masthead; navigation is quiet and typographic.
- A short author introduction, then the article list is the main content.
- Feed rows show category chip, strong title, date/reading time and a short
  summary; a narrow right sidebar carries author, series, archive and categories.
- Article pages use a narrow reading column with a sticky table of contents,
  clear H2/H3 hierarchy, breadcrumb, and one restrained accent colour.
- Simple footer; no oversized hero, no card grid, no gradients.

## 3. Design specification

### 3.1 Visual language and tokens (`assets/css/site.css` `:root`)

| Role | Token | Value | Contrast |
| --- | --- | --- | --- |
| Page background | `--site-bg` | `#ffffff` | base |
| Secondary surface (footer, TOC) | `--site-surface` | `#f7f8fa` | — |
| Subtle surface (chips, hover) | `--site-surface-alt` | `#f1f4f8` | — |
| Hairline border | `--site-border` | `#dfe5ec` | — |
| Strong border / UI boundary | `--site-border-strong` | `#5f6f82` | 5.14:1 on white |
| Heading navy | `--site-blue-950` | `#0d1f36` | 16.58:1 on white |
| Brand navy | `--site-blue-900` | `#143a63` | — |
| Accent / eyebrow | `--site-blue-700` | `#1b5a96` | 7.12:1 on white; 6.49:1 on `--site-blue-50` |
| Body text | `--site-text` | `#1c2632` | 15.30:1 on white |
| Secondary text | `--site-text-soft` | `#3a4757` | 9.46:1 on white |
| Muted metadata | `--site-muted` | `#566476` | 6.03:1 white; 5.68:1 on surface |
| Link | `--site-link` | `#17568f` | 7.60:1 white; 7.15:1 on surface |
| Link hover | `--site-link-hover` | `#0d3f6e` | — |
| Focus ring | `--site-focus` | `#b45309` | 5.02:1 on white; 3.30:1 on heading navy; 3px outline |
| Code surface / border | `--site-code-bg` / `--site-code-border` | `#f6f8fa` / `#dbe2ea` | — |

Other tokens: `--site-prose-font` (Lora), `--site-ui-font` (Open Sans),
`--site-mono-font`, spacing `--site-space-1..7`, radii `--site-radius-sm|--site-radius|--site-radius-pill`,
`--site-transition: 150ms ease`, `--site-container-max: 72rem`,
`--site-gutter: 1.25rem`, `--site-max-width: 45rem`,
`--site-header-height: 4rem`. Breakpoints: 576, 640, 768, 992, 1200 px.
Reduced-motion and print blocks remain at the end of the stylesheet.

Typography: Lora serif for H1–H3 headings, feed titles, prose, TOC and footer
brand; Open Sans for H4, navigation, metadata, buttons, sidebar labels, forms
and footer links. Mono stack for code. Only the two font families already loaded by the
theme are used. No gradients, no decorative illustrations, shadows only on the
search dialog.

### 3.2 Header and navigation (`_includes/nav.html`, `_includes/header.html`)

- Fixed 4rem white bar, bottom hairline. Brand lockup: **MIM And Beyond**
  (Lora) with `navbar-tagline` ("Identity Engineering · Governance · Automation")
  from `_config.yml`.
- Links: Guides, Topics, Projects, About + Search button. The current page gets
  a 2px underline and `aria-current="page"`; an article marks its Guides parent
  with `aria-current="true"`. Search keeps existing dialog IDs, focus trap/inert
  handling and `aria-expanded`.
- Mobile: Bootstrap collapse toggle (`aria-controls`, `aria-expanded`), menu
  inside the fixed bar, no horizontal overflow at 320 px.
- Inner pages use a shared header include: breadcrumbs ("Home / section / cluster"),
  uppercase eyebrow, page H1, subtitle, meta row, optional terminology note,
  optional framed cover figure. Covers are decorative by default (`alt=""`,
  figure `aria-hidden="true"`); a post can set `cover-alt` when the image carries
  information.

### 3.3 Homepage (`_layouts/home.html`, `_includes/homepage/*`)

```text
+----------------------------------------------------------------------------+
| MIM And Beyond (tagline)                    Guides Topics Projects About Q |
+----------------------------------------------------------------------------+
| Microsoft Identity Engineering, Governance & Automation      (H1)         |
| Practical architecture ... cloud security.                                 |
| [avatar] By Suryendu Bhattacharyya, technical consultant · GitHub · LinkedIn · RSS |
+------------------------------------------+---------------------------------+
| Latest articles              All guides  | FEATURED GUIDE                  |
| [topic] · date · read time               | primary guide title, summary    |
| Title (Lora, linked)                     | Read the guide ->               |
| Short description                        | START HERE (6 essential guides) |
| [optional thumbnail: desktop >= 640px]   | TOPICS (clusters + counts)      |
| ... 10 newest posts from paginator       | ARCHIVE (years + counts)        |
| Page 1 of 6        Older posts ->        | Chronological archive · Tag index · RSS |
+------------------------------------------+---------------------------------+
| Featured-guide ad slot (unchanged AdSense include)                         |
+----------------------------------------------------------------------------+
| Compact footer: brand/tagline, social icons, nav, copyright, privacy      |
+----------------------------------------------------------------------------+
```

- Page 1 = 10 newest posts; `/page2/`–`/page6/` = archive pages with an
  "All articles — Page N of 6" H1 and the same feed/sidebar layout. Pagination
  is the theme's existing paginator and links are preserved. The Featured-guide
  ad slot sits below both columns in its own `.container-md` row, spanning the
  full content width (measured 1112px at 1440px).
- Feed metadata: cluster short label (from `_data/topics.yml`, shown when a
  post's tags match a cluster; five legacy posts — the two 2020 samples and
  three 2023 posts tagged books/interview — have no cluster label), publication
  date, computed reading time (`_includes/read-time.html`: 200 wpm, rounded
  up), and "Reviewed" date when `last_reviewed` is present. The same
  `read-time.html` include drives the feed cards, archive and curated lists,
  and the article header.
- Feed description: `_includes/post-summary.html` (shared with `/guides/`):
  `_data/summaries.yml` override → `subtitle` → `share-description` → first
  prose paragraph with at least four words, skipping headings, tables of
  contents and the title; paragraph fallbacks are cut to 30 words. Six
  `_data/summaries.yml` overrides replace the opening task step (AWS Cookbook
  2.1), two Terraform question sets that shared one subtitle, the Docker IIQ
  primer, the API OAuth tagline and the step-up authentication tagline. All 51
  feed rows render a description, and none repeats its title.
- Thumbnails come from `thumbnail-img` → `cover-img` via existing image
  metadata `<picture>` WebP + fallback, `loading="lazy"`, `decoding="async"`,
  intrinsic `width`/`height`; hidden below 640 px so image-less and image posts
  read as one consistent list. The whole thumbnail is a duplicate, hidden link
  (`tabindex="-1" aria-hidden="true"`).
- `home_latest` was removed from `_data/featured.yml`: the feed is now purely
  chronological, and curation controls the sidebar and `/guides/` via `primary`,
  `essential`, `recommended`, `excluded_from_curated`.

### 3.4 Discovery and inner pages

- `/guides/`: Featured guide → Essential guides → Recommended deep dives, each
  entry with topic label, date, read time, linked title and description (the
  featured guide also has an explicit "Read the guide" link; Essential entries
  prefer `_data/featured.yml` summaries, Recommended entries use
  `_includes/post-summary.html`) → chronological archive grouped by year
  (`#archive-2026`, `#archive-2024`, `#archive-2023`) linking to posts, topics
  and tag index. As at `master`, the two legacy 2020 sample posts in
  `excluded_from_curated` are not listed.
- `/topics/`: four-pillar strip, jump nav, six cluster sections with counts and
  post lists (anchors `#cross-tenant-identity` … `#cloud-iam`).
- `/projects/`: verified repositories as editorial entries: eyebrow, monospace
  repository title, summary, `<dl>` facts (Problem, How it works, Engineering
  contribution, Key files), tag pills, repository and companion guide links.
- `/aboutme/`, `/privacy/`, `/tags/` (tag index + anchored sections `#tag`):
  same header/typography; content preserved. `/404.html` uses the same shared
  header (breadcrumb, "404 error" eyebrow, H1), prose and footer; the original
  message, home-page link and illustration remain; no ad units; one H1.
- `/tags.html` and tag anchors keep the existing `#full-tags-list` markup hooks
  used by the screenshot script. Component styles are scoped under
  `#full-tags-list` so upstream theme rules cannot override entry spacing, link
  size or date style; chip margins reset to the `.tag-index` gap.
- The single main column (`.page-shell`) is 50rem wide, aligned with the header
  container (no more 8/12-column offset).

### 3.5 Article experience (`_layouts/post.html` unchanged markup hooks, `assets/css/site.css`)

- Header: breadcrumb, eyebrow, H1, subtitle, byline/publication/review/read-time
  row, terminology note, framed cover. On mobile, separators are replaced by
  spacing so wrapped meta rows never start or end with a dangling dot.
- Reading layout above 1200 px: two columns — sticky TOC (`On this page`, 15rem)
  + 45rem article. Below 1200 px the TOC is a native `<details>` box above the
  prose. H2/H3 still receive `id`s and the JS scroll-spy keeps the active item
  marked; mobile `<details>` keeps the existing behaviour.
- Prose, blockquotes, lists, callouts, horizontal rules, tag pills, related
  cards, pager, share buttons, comments include, code frames (language label,
  copy button, line wrapping inside horizontally scrollable `<pre>`), tables in
  their scrollable wrapper, print styles and reduced-motion rules are retained
  with the new tokens.
- Related guides (`_includes/article/related-posts.html`) keep the cluster/tag
  scoring and now use `.entry-meta` and the shared `read-time.html` include.
  Pager and ad slot (`post_related_slot`) keep their include and order.

### 3.6 Preserved behaviour

- Search markup and JS untouched; the corpus generator excludes `/404.html`
  by URL, so site search keeps 57 entries (51 posts + 6 pages) and does not
  index the 404 page or depend on its title. Ad slot markup and CSS are
  behaviour-identical to `master` (collapse only on `data-ad-status="unfilled"` /
  `"unfill-optimized"`), so units remain visible while pending. As on `master`,
  a pending unit reserves no fixed height (it measures 0px until AdSense fills
  it or removes it); this is deliberate and was not changed.
- GA4 guard and `assets/js/analytics.js` are untouched; `data-track`,
  `data-placement`, `data-destination` and `data-topic-id` are retained in the
  new markup, with the `data-placement` renames listed in §1. JSON-LD, RSS,
  sitemap and SEO includes are unchanged.

## 4. Architecture and files changed (all uncommitted)

| Area | Files |
| --- | --- |
| Layouts | `_layouts/home.html` (rewritten: intro, feed, sidebar, pagination, full-width ad row), `_layouts/page.html` (single `.page-shell`, ad slot, lazy images, comments), `_layouts/404.html` (shared page header, no ad units) |
| Includes (new) | `_includes/homepage/intro.html`, `_includes/homepage/feed.html`, `_includes/homepage/discovery.html`, `_includes/read-time.html` (single owner of the 200-wpm reading-time formula, `ceil`), `_includes/post-summary.html` (shared feed/guides summary fallback) |
| Includes (rewritten) | `_includes/nav.html`, `_includes/header.html`, `_includes/footer.html`, `_includes/article/related-posts.html` (meta class and read-time include) |
| Includes (removed) | `_includes/homepage/{hero,featured-guide,domains,essential-guides,latest-posts,author-card}.html` |
| Pages | `guides/index.md`, `topics/index.md`, `projects/index.md`, `aboutme.md`, `tags.html`, `404.html` |
| Data/config | `_data/featured.yml` (removed `home_latest`), `_data/summaries.yml` (six curated summary overrides), `assets/data/searchcorpus.json` (excludes `/404.html` by URL), `_config.yml` (`navbar-tagline`; build excludes for untracked nested clones `suryendub/`, `suryendub.github.io/`; unused `feed_show_excerpt`/`feed_show_tags` removed, `excerpt_length` kept for meta/RSS) |
| CSS | `assets/css/site.css` rewritten (2,847 lines) around tokens; JS untouched |
| Scripts | `scripts/validate_site.py` (removed dead `home_latest` check and old hero-image branch; picture checks retained; validates `_data/summaries.yml` URLs and non-empty string values; rejects `/404.html` in the search corpus; allows string `cover-alt`), `scripts/screenshots.cjs` (now 10 routes: home, guides, topics, projects, about, privacy, article-cover, article-code, tags, long-post) |
| Docs | `AGENTS.md`, `README.md`, `docs/AUTHORING.md` (curation now sidebar/guides; summary overrides; cover-alt; thumbnail description), `docs/POST_TEMPLATE.md`, `docs/redesign/DESIGN.md`, `PROGRESS.md`, `SKILLS.md`, `HANDOVER.md`, this file |

Screenshot tooling is not committed: `screenshots/`, `node_modules/`, `_site/`
remain gitignored; `playwright-core@1.66.1` and `axe-core@4.10.3` were installed
locally with `npm install --no-save --no-package-lock` only for verification.
The pre-existing untracked nested clones (`suryendub/`, `suryendub.github.io/`)
were preserved untouched and excluded from the Jekyll build.

## 5. Iteration reports

### Iteration 1 — Design specification and baseline
- Objective: audit repo and reference; baseline captures; plan and tokens.
- Files changed: none (docs added during this assignment are listed below).
- Decisions: content-first publication; chronological feed; restrained navy
  accent; Lora/Open Sans; 4rem header; 50rem main column; 72rem container.
- Tests: built current site; captured 35 baseline PNGs (10 routes × desktop 1440
  and mobile 390, plus viewport crops) to `screenshots/editorial/baseline/`;
  captured 4 reference PNGs to `screenshots/editorial/reference/`.
- Screenshots: `screenshots/editorial/baseline/`, `screenshots/editorial/reference/`.
- Problems found: old homepage was a portfolio landing page (hero, featured
  card, pillar cards, essential grid, author card, "Recent engineering notes");
  page column did not align with header; guides page repeated double rules;
  discovery sections were split across homepage, guides and topics.
- Remaining: implement.

### Iteration 2 — Header and navigation
- Objective: compact masthead, clear wordmark/descriptor, active states, mobile menu.
- Files changed: `_includes/nav.html`, `_config.yml` (`navbar-tagline`), CSS nav/base sections.
- Decisions: brand lockup stacked wordmark + tagline; fixed 64px bar; 2px active
  underline; Search trigger keeps dialog contract; 576/640px mobile heading scale.
- Tests: production build, validator, unit tests; WIP screenshots; opened the
  mobile menu in a 390px browser and verified `aria-expanded`, menu bounds
  (4–386px) and zero overflow; keyboard skip link and focus ring (3px amber).
- Screenshots: `screenshots/editorial/wip1/`, `screenshots/editorial/audit/mobile-menu-open.png`.
- Problems: none blocking; later removed the trailing-dot underline pattern from
  meta rows on mobile (Iteration 6).
- Remaining: homepage, discovery, articles, responsive, review.

### Iteration 3 — Homepage
- Objective: replace the portfolio hero/card stack with an editorial brief + feed.
- Files changed: `_layouts/home.html`, `_includes/homepage/{intro,feed}.html`,
  `_data/featured.yml` (removed `home_latest`), deleted six old homepage partials, CSS homepage sections.
- Decisions: keep H1 text "Microsoft Identity Engineering, Governance &
  Automation"; compact byline with avatar/GitHub/LinkedIn/RSS; feed from
  `paginator.posts` (10 per page); metadata cluster/date/read time/reviewed;
  descriptions from `subtitle`; thumbnails only ≥640px; keep pagination and the
  existing ad slot after pagination.
- Tests: build, validator, unit tests; viewed 1440 and 390 screenshots.
- Screenshots: `screenshots/editorial/wip1/home-1440.png`, `home-390.png`.
- Problems: second entry repeated its title as description; a later check found
  a one-word excerpt ("Design") on an AWS post. Both fixed in the feed Liquid
  (title equality check; minimum four words for fallback excerpt).
- Remaining: sidebar discovery.

### Iteration 4 — Content discovery
- Objective: consistent discovery across homepage sidebar and section pages.
- Files changed: `_includes/homepage/discovery.html`, `guides/index.md`,
  `topics/index.md`, `projects/index.md`, `aboutme.md`, `tags.html`, `404.html`, CSS page sections.
- Decisions: sidebar = Featured guide (`primary`), Start here (6 `essential`),
  Topics with counts, Archive years linking to `/guides/#archive-YYYY` + complete
  archive/tag index/RSS. `/guides/` now also owns the complete year archive;
  `/topics/` keeps pillar strip, jump nav and six cluster lists; `/projects/`
  uses `<dl>` facts; all existing anchors/routes preserved.
- Tests: build, validator, unit tests; full-page 1440/390 screenshots for all
  six pages.
- Screenshots: `screenshots/editorial/wip1/{guides,topics,projects,tags,privacy,about}-1440.png` and matching 390.
- Problems: guides page showed double horizontal rules where section headings
  and the first list row both drew borders; removed the first-row top border and
  the featured block's top border (Iteration 7).
- Remaining: article pages.

### Iteration 5 — Individual article pages
- Objective: apply the editorial language to articles without losing features.
- Files changed: `assets/css/site.css` article/TOC/prose/code/table/callout/
  related/pager/print blocks, `_includes/header.html`, `_layouts/page.html`,
  `_includes/article/related-posts.html`, `_includes/footer.html`.
- Decisions: 15rem sticky TOC + 45rem prose above 1200px, `<details>` TOC below;
  code frames with language label and existing copy button; wide tables stay in
  the JS scroll wrapper; callouts, print and reduced-motion preserved.
- Tests: build, validator, unit tests; browser interaction check on the
  Lifecycle Workflows article at 1440px: TOC visible & sticky with 9 links, 5
  copy buttons, first click → "Copied" plus screen-reader status "Code copied to
  clipboard."; long PowerShell article on 390px: TOC collapsed `<details>` with
  22 links, expands without overflow.
- Screenshots: `screenshots/editorial/wip1/{cross-sync,lifecycle,powershell,dir-ext}-*.png`,
  `screenshots/editorial/audit/{lifecycle-code-1440,lifecycle-bottom-1440,powershell-toc-mobile-390}.png`.
- Problems: mobile meta rows wrapped with leading/trailing separators; fixed
  by hiding `.middot`/`.meta-sep` below 576px and using column/row gap.
- Remaining: responsive audit and critical review.

### Iteration 6 — Responsive refinement
- Objective: verify 320×700, 375×812, 390×844, 768×1024, 1024×768, 1280×800,
  1440×900.
- Files changed: CSS responsive tweaks (feed thumbnails ≥640px only, mobile
  meta spacing, TOC breakpoint at 1200px, mobile nav).
- Tests: Playwright audit of 15 routes × 7 viewports (105 checks): max
  horizontal overflow 0, exactly one H1 per page, no page errors; targeted
  screenshots at 320, 768 and 390 for home, guides, projects, about, tags and
  articles.
- Screenshots: `screenshots/editorial/wip2/` (35 PNGs), `screenshots/editorial/audit/{home-320,guides-320,lifecycle-320,home-768,lifecycle-768,projects-390,about-390,guides-390}.png`.
- Problems: at 320px the feed meta row left a trailing "·" before wrapped
  "13 min read"; fixed in Iteration 7 together with the aria-hidden separators.
- Remaining: final review and formal screenshot set.

### Iteration 7 — Visual and technical review
- Objective: compare final build with reference, baseline and this
  specification; fix the top weaknesses; run automated checks.
- Files changed: `assets/css/site.css` (guides border cleanup, entry list
  spacing, archive spacing, mobile separators, footer link underline),
  `_includes/homepage/feed.html` (duplicate-title guard, four-word minimum for
  fallback excerpts), `scripts/validate_site.py`, `scripts/screenshots.cjs`,
  documentation.
- Three most significant remaining weaknesses at the start of the iteration and
  their fixes:
  1. **Double rules on `/guides/`** made section headings look boxed. Removed
     the featured block top border and the first-row top border; adjusted
     `.guide-feature`, `.entry-list`, `.index-list` spacing.
  2. **Feed descriptions hurt credibility**: the External Collaboration entry
     repeated its own title, and the AWS VPC 2.1 entry showed the single word
     "Design" from a stripped `## Design` heading. Fallback excerpts are now
     suppressed when equal to the title or under four words.
  3. **Broken-looking metadata on narrow screens** (dangling "·") and a
     **serious axe violation** (`link-in-text-block`) on the footer
     "MIMAndBeyond" link. Separators are hidden below 576px in favour of gap
     spacing; the footer link is underlined in all states.
- Tests: production build; validator; 6 unit tests; `node scripts/screenshots.cjs`
  (10 routes, desktop + mobile, 26 PNGs); deep browser audit (below); axe-core
  WCAG 2.0/2.1/2.2 A/AA on 13 desktop routes and 10 mobile routes; final
  screenshots (35 PNGs).
- Screenshots: `screenshots/editorial/final/` (35 PNGs: 13 routes at 1440 and
  390 full page = 26, plus 9 viewport crops), `screenshots/editorial/audit/`,
  and `screenshots/*.png` from the repository screenshot script.
- Remaining/limitations: see §7.

### Post-review fixes (independent auditor pass)

After the iteration above, `freebuff-auditor` reviewed the branch (scores: spec
8, design 6, correctness 8, quality 6) and confirmed the earlier fixes. These
worthwhile findings were fixed directly:

1. **Header gutter regression at 992–1199px.** Upstream `beautifuljekyll.css`
   gives `.navbar-collapse` `margin: 0 -1rem` below 1200px, so at 1024×768 the
   Search button ended 4px from the viewport edge and the open mobile menu
   started 4px from the edge. Added a base `.navbar-custom .navbar-collapse`
   margin/border reset and a gutter-aligned mobile override. Verified: Search
   button right edge equals the content column right edge at 992, 1024, 1199,
   1200 and 1440px; open menu bounds equal the content gutter (390px: 20–370px;
   768px: 20–748px); zero overflow.
2. **Screen-reader counts in the sidebar.** Topic and year counts now announce
   "N articles" via visually hidden text.
3. **Reading-time helper.** The 200-wpm formula lives in
   `_includes/read-time.html`, used by the feed, `/guides/`, `/topics/`,
   related posts and (since the second review below) the article header.
4. **Dead CSS.** Removed unused `.btn-site-primary`, `.btn-site-accent`,
   `.btn-site-secondary` and `.entry-title-link` rules.
5. **Documentation accuracy.** Corrected the final screenshot inventory and
   documented the conditional topic label and pending ad-slot height.

Deliberately left as-is: cluster-membership counting in `discovery.html` and
`topics/index.md` (build-time only; every count was checked against
`/topics/` and `/guides/`), the archive-year rebuild in the sidebar, and the
overlap between `DESIGN.md` and `EDITORIAL.md` tokens (kept as a quick
reference and the full rationale respectively).

### Follow-up fixes (second review: Standards + Spec)

A second review checked rendered computed styles, cross-page consistency and
spec prose against actual output. These findings were fixed directly:

1. **Reading time is single-owner everywhere.** `_includes/header.html` now uses
   `_includes/read-time.html` (`divided_by: 200.0 | ceil`, rounded up) instead of
   the theme's `readtime.html`. Feed cards, archive/curated lists and every
   article header agree (0 mismatches on the 49 archived posts; all 51 posts use
   the include). Page-1 reading times in order are 13, 2, 12, 1, 2, 2, 5, 1,
   2, 4 min.
2. **Prose rules no longer override components on `.page-content` pages.**
   Base page/article prose selectors use `:where(.page-content)`, so component
   classes win. Computed styles verified in Chrome at 1440px: `/projects/`
   title is monospace 16.32px with 2.4/9.6px margins and no border/padding
   (eyebrow-to-title gap 7px); `/guides/` titles are 24px/18.56px/16.64px,
   descriptions 14.56px with zero margins, `.archive-year` is Open Sans
   12.16px; `/topics/` cluster titles are 22.08px with no bottom border;
   `/aboutme/` and `/privacy/` prose keeps 17px/1.74 text and Lora H2 with a
   hairline.
3. **`/tags/` specificity.** Entry rules are scoped under `#full-tags-list` and
   `.tag-index .tag-btn` resets the theme margin. Verified: entry margin 0, link
   15.2px Lora bold, date 12px normal, 4.8px chip gap, heading and entry left
   edges aligned.
4. **Feed and guide descriptions.** New `_includes/post-summary.html`: override
   (`_data/summaries.yml`) → `subtitle` → `share-description` → first prose
   paragraph (4+ words; skips headings, tables of contents and the title; 30-word
   cut). It replaces the excerpt filter in the feed (no blanket "Table of
   Contents" suppression, no `#aws/...` false positives, no repeated subtitle
   titles) and is used by `/guides/` Essential/Recommended entries.
   `_data/summaries.yml` adds a summary for `/2024-08-02-AWSVPC1/`, whose only
   paragraph is a task step. Result: 51/51 feed rows and 7/7 Recommended
   entries show a description; none repeats its title.
5. **Recommended deep dives metadata.** All 7 entries show the topic label from
   `entry.cluster` and a description; Essential entries fall back to the shared
   summary include when `entry.summary` is absent.
6. **Cover alt text.** Removed the fabricated "Diagram illustrating <title>".
   Covers are decorative by default (`alt=""`, figure `aria-hidden="true"`) and
   become informative when a post sets the new optional `cover-alt` front-matter
   field (documented in `docs/AUTHORING.md` and `docs/POST_TEMPLATE.md`;
   validator allows it).
7. **`/404.html` uses the shared header.** `_layouts/404.html` includes
   `header.html type="page"`: breadcrumb, "404 error" eyebrow, single H1, Lora
   title, body message with home-page link, original illustration, no ad units.
8. **Homepage ad slot placement.** Moved out of the feed column into its own
   `.container-md` row after `.home-columns` (1112px wide at 1440px, matching
   the two-column content width; top edge below the sidebar).
9. **TOC width and active nav.** Article grid is `15rem` TOC + `45rem` article
   (measured 240px + 720px at 1440px). Article pages mark the Guides parent link
   with `aria-current="true"` (changed from `"page"` in the third review;
   exact page links keep `aria-current="page"`).
10. **Labels and accessibility.** The Featured-guide sidebar section and the
    homepage feed section use `aria-labelledby` (ids `sidebar-featured-heading`,
    `latest-posts-title`).
11. **Config and docs accuracy.** Removed unused `feed_show_excerpt` and
    `feed_show_tags` from `_config.yml` (the homepage feed does not read them);
    `excerpt_length: 50` stays and is documented as the meta-description/RSS
    limit. Corrected `DESIGN.md` typography/roles/wireframe/mapping,
    `_data/featured.yml` comment, `docs/AUTHORING.md` thumbnail and curation
    notes, and this file's claims (analytics placement renames, TOC width,
    summary source, cover alt, read-time owner).
12. **Validator.** Validates `_data/summaries.yml` URLs and non-empty summaries,
    and accepts `cover-alt` in post front matter.

### Follow-up fixes (third review: Standards + Spec)

A third review checked the full diff against `HEAD` (`dcb46b7`), rendered
output and documentation. These findings were fixed directly:

1. **Search corpus preserves 57 entries.** `assets/data/searchcorpus.json`
   excludes `/404.html` by URL instead of relying on its old title, so the 404
   page is no longer in site search (57 entries: 51 posts + 6 pages, matching
   `master`). The validator rejects `/404.html` in the corpus.
2. **Reading time truly rounds up.** `_includes/read-time.html` uses
   `divided_by: 200.0 | ceil` (it was `floor + 1`). The 400-word EC2 SSM post
   for `/2024-07-28-aws-ec2-instance-using-ssm/` now renders 2 min on every
   surface, matching `master` and the written formula.
3. **`/tags/` headings have one hairline.**
   `#full-tags-list h2.linked-section` resets `border-bottom: 0; padding-bottom:
   0`, so the prose rule no longer boxes each of the 121 tag headings between
   two rules.
4. **`aria-current` semantics.** An exact page link emits `aria-current="page"`;
   the Guides parent on an article emits `aria-current="true"` (section
   ancestor, not the current page).
5. **Cover alt policy documented consistently.** Covers stay decorative by
   default (`alt=""`, figure `aria-hidden="true"`, optional `cover-alt`).
   `AGENTS.md` and `README.md` now state the same rule as `docs/AUTHORING.md`.
   Post files and their front matter remain unchanged from `master`; 26 of the
   46 covers are repeated in the article body and 20 are cover-only images
   hidden as decorative unless a post sets `cover-alt`.
6. **Curated feed and guide summaries.** `_data/summaries.yml` now holds six
   overrides: AWS Cookbook 2.1, the two Terraform Associate question sets, the
   Docker IIQ primer, the API OAuth post and the step-up authentication post.
   `_includes/post-summary.html` parses paragraphs by closing `</p>` tag (so
   `<p>` attributes work) and drops dead title/whitespace guards.
7. **`/aboutme/` link row margin.** `.page-content .about-intro
   p:not(.about-links)` keeps the 1rem top margin on `.about-links` (measured
   16px). `DESIGN.md` typography (H4 uses Open Sans), the homepage wireframe
   (LinkedIn) and archive wording were corrected; `topics-nav` is now recorded
   as an unchanged placement.
8. **Archive wording.** `/guides/` and the sidebar link say "chronological
   archive" instead of "complete chronological archive": the two legacy 2020
   sample posts in `excluded_from_curated` remain omitted, as at `master`.
9. **Validator hardening.** `_data/summaries.yml` values must be non-empty
   strings, `cover-alt` must be a string, and `/404.html` is rejected from the
   search corpus.
10. **Summary escaping has one owner.** `_includes/post-summary.html` decodes
    HTML entities from rendered paragraphs (`&amp;`, `&lt;`, `&gt;`, quotes,
    dashes, `&nbsp;`) and escapes its final text once. `feed.html` and
    `guides/index.md` print that text directly (no second `escape`), so a
    literal `&` renders as `&` rather than `&amp;`. `discovery.html` and the
    guides featured description escape raw `_data/featured.yml`/front-matter
    text themselves, as before. The stale second-review `aria-current="page"`
    note, README curation wording and the page-1 reading-time list were
    corrected.

## 6. Final verification evidence (2026-12-28, local `_site/`)

| Check | Command | Result |
| --- | --- | --- |
| Production build (re-run after follow-up) | `PATH="/usr/local/Cellar/ruby@3.3/3.3.14_1/bin:…" BUNDLE_PATH=vendor/bundle JEKYLL_ENV=production bundle exec jekyll build --trace` | Pass: 64 HTML pages, 51 posts, 6 pagination pages |
| Site validator (re-run after follow-up) | `python3 scripts/validate_site.py --site _site` | Pass: 64 HTML pages, 51 posts, 0 warnings |
| Unit tests (re-run after follow-up) | `python3 -m unittest discover -s scripts -p 'test_*.py'` | Pass: 6 tests OK |
| Screenshot script (re-run after follow-up) | `CHROME_PATH="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" node scripts/screenshots.cjs` | Pass: 10 routes × 2 viewports + mid-page shots, 26 PNGs regenerated in `screenshots/` |
| Rendered styles (follow-up) | Playwright (`/tmp/mim-tools/verify-fixes.cjs`, outside repo) | 36 checks pass: computed styles on `/projects/`, `/guides/`, `/topics/`, `/tags/`, `/aboutme/`, `/privacy/`; TOC 240px + article 720px; homepage ad 1112px below columns; 404 shared header; page-3/article metadata; overflow + H1 sweep on 12 routes × 4 widths (320, 390, 768, 1440) |
| Nav gutter alignment | Playwright at 992, 1024, 1199, 1200, 1440, 390, 768 | Search button right edge = content right edge at all widths; open menu = content gutter (390: 20–370; 768: 20–748); 0 overflow |
| Responsive audit | headless Chrome, 15 routes × 7 viewports (320, 375, 390, 768, 1024, 1280, 1440) | 105 checks: 0 horizontal overflow, 0 pages with H1 ≠ 1, 0 page errors |
| axe-core WCAG A/AA (re-run after follow-up) | desktop 13 routes (`/tmp/mim-tools/deep-audit.cjs`); mobile 390px 10 routes (`/tmp/mim-tools/mobile-axe.cjs`), injected axe-core 4.10.3, tags wcag2a/2aa/21a/21aa/22aa | 0 violations on all 23 route checks |
| Interactions | Playwright script (`/tmp/mim-tools/deep-audit.cjs`, outside repo) | Skip link first Tab + 3px outline; search opens with focus trapped in dialog, 10 results for "provisioning", Escape closes and returns focus to trigger with no inert leftovers; mobile menu opens/closes (`aria-expanded` true/false), 0 overflow; TOC sticky/active; copy button writes clipboard and announces status; mobile TOC expands with 0 overflow |
| Reference vs baseline vs final | Visual review of screenshots listed above | Final set reviewed at 320, 390, 768, 1440 for home, guides, topics, projects, about, tags, privacy, 404 and four articles |
| Third-review focused checks | `node /tmp/mim-tools/verify-third.cjs` (outside repo) | 21 checks pass: search corpus 57 entries without `/404.html`; `/tags/` headings 1px top, 0 bottom, 0 padding-bottom (121 headings); `.about-links` top margin 16px; guides archive wording, 49 rows and 6 + 7 descriptions with overrides; 51 feed rows with non-duplicate descriptions; 400-word EC2 SSM post reads 2 min in header and feed; article Guides `aria-current="true"` and `/guides/` `aria-current="page"`; decorative cover; `/404.html` single H1, no ads |
| Third-review regression checks | `node /tmp/mim-tools/verify-fixes-v3.cjs` (outside repo; assertion updated for `aria-current="true"`) | 36 checks pass: computed styles, TOC 240px + 720px, ad row below columns, overflow + one-H1 sweep on 12 routes × 4 widths |
| Third-review axe and interactions | `node /tmp/mim-tools/deep-audit.cjs /tmp/mim-audit3` | axe-core 13 desktop routes 0 violations; search, skip link, mobile nav, TOC and copy interactions pass |
| Third-review mobile axe | `node /tmp/mim-tools/mobile-axe.cjs` | 10 routes at 390px, 0 violations |
| Third-review screenshot script | `CHROME_PATH="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" node scripts/screenshots.cjs` | Pass: 26 PNGs regenerated in `screenshots/` |
| Summary include probe | Ruby Liquid render of `_includes/post-summary.html` with Jekyll filters | `AT&amp;T` in a rendered paragraph escapes once (no `&amp;amp;`); `<tag>` stays escaped; `<script>` is stripped; `<p class="lead">` is parsed |

Environment: macOS, Ruby 3.3.14 (`github-pages` v233 bundle), Python 3, Node
24, local Google Chrome (`/Applications/Google Chrome.app`), Chromium via
`playwright-core@1.66.1`. Third-party hosts (`googlesyndication`,
`googletagmanager`, `google-analytics`, `doubleclick`, `commentbox.io`,
`unpkg.com`) were blocked during browser checks, so no live ad, analytics or
comment network calls were made.

Ad/analytics behaviour: `_includes/ads.html`, `_includes/gtag.html`,
`assets/js/analytics.js`, `assets/js/site.js` and the ad-slot CSS rules are
unchanged from `master`; `.ad-slot` only collapses on
`data-ad-status="unfilled"` / `"unfill-optimized"`. The new markup keeps
`data-track`, `data-placement`, `data-topic-id`, `data-destination` and
`data-article-path`, so the existing delegated events still apply.

## 7. Global skills discovery and honest record (this assignment)

- Discovered and read: `~/.agents/skills/` (358 entries; `~/.claude/skills` and
  `~/.config/opencode/skills` are symlinks/related), including
  `code-review`, `codebase-design`, `improve-codebase-architecture`,
  `principle-redesign-from-first-principles`, `principle-subtract-before-you-add`,
  `principle-minimize-reader-load`, `principle-experience-first`, `simplify`,
  `ui-test`, `browser`, `technical-writing`, `unslop`, `writing-for-agents`.
- No dedicated frontend/web design, design-system, Jekyll/Liquid, WCAG/axe or
  Lighthouse skill existed in the global catalog or repository. No skill was
  claimed that does not exist.
- Applied guidance directly (not via a skill loader): redesign from first
  principles (rebuilt home/page composition around the content-first model),
  subtract before adding (deleted six superseded homepage partials, removed
  `home_latest`, validator dead code and README/authoring references), minimise
  reader load (single feed partial, one discovery partial, one CSS token layer),
  simplify/technical writing (short documentation, predictable names), and
  ui-test's adversarial browser checks (overflow, keyboard, search, copy, TOC).
  Full historical record: `docs/redesign/SKILLS.md`.

## 8. Limitations

- Browser verification used Chromium only (headless Google Chrome on macOS).
  Safari, Firefox and real touch devices were not tested.
- No Lighthouse run, no live GitHub Actions run, no GitHub Pages deployment, no
  Search Console/Rich Results test, no real AT screen-reader session. axe-core
  automated checks and keyboard tests are not a substitute for manual AT review.
- Live AdSense fill, GA4 dispatch and CommentBox loading were not exercised
  against third-party servers (hosts blocked); their code/config was not changed.
- Screenshots and audit JSON are local review artefacts under gitignored
  `screenshots/` (not committed); reference screenshots are captures of
  hartiga.de used only for comparison.
- Cover images are decorative by default; a post that needs a described cover
  must set `cover-alt`. Post front matter is unchanged from `master`: 26 of the
  46 covers are repeated in the article body (where the image has its own alt
  text) and 20 are cover-only images hidden as decorative. No post sets
  `cover-alt` because front matter must stay unchanged from `master`; a
  cover-only informative diagram is therefore hidden from assistive technology
  until a later front-matter edit adds `cover-alt`. Feed summaries use six
  curated overrides in `_data/summaries.yml`; other posts rely on `subtitle`,
  `share-description` or their first prose paragraph.
- Page 1 of the homepage no longer has an eager hero image; the validator was
  updated accordingly. All homepage previews now load lazily with dimensions.
- Working tree: on branch `redesign/editorial-publication` (based on `dcb46b7`)
  with staged deletions of the six old homepage partials, modified files and new
  untracked homepage partials and docs. Nothing is committed, pushed, merged or
  deployed.
