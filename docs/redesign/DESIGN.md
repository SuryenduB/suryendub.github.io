# Design System and Architecture Specification (Editorial)

Current as of 2026-12-28. This supersedes the earlier portfolio-style
specification; that work is recorded in `HANDOVER.md` and `PROGRESS.md`
(Phases 1–15). The design is an original editorial layer on pinned
`daattali/beautiful-jekyll@7286eb8`, using only the theme's existing Lora
(prose) and Open Sans (UI) fonts. Full rationale, iteration reports and
verification evidence: `EDITORIAL.md`.

## Visual direction

An understated technical publication: white page, dark navy serif headlines,
clean sans-serif metadata, hairline rules, one blue accent and an amber focus
ring. No gradients, decorative cards, oversized hero or illustrations.

## Design tokens (`assets/css/site.css` `:root`)

| Role | Token | Value | Contrast |
| --- | --- | --- | --- |
| Page background | `--site-bg` | `#ffffff` | base |
| Secondary surface | `--site-surface` | `#f7f8fa` | footer, TOC, code headers |
| Alternate surface | `--site-surface-alt` | `#f1f4f8` | chips, hover rows |
| Border | `--site-border` | `#dfe5ec` | hairlines |
| Strong border | `--site-border-strong` | `#5f6f82` | 5.14:1 on white |
| Heading navy | `--site-blue-950` | `#0d1f36` | 16.58:1 on white |
| Deep navy | `--site-blue-900` | `#143a63` | interactive labels, pager, project titles |
| Accent | `--site-blue-700` | `#1b5a96` | 7.12:1 white; 6.49:1 on `--site-blue-50` |
| Body text | `--site-text` | `#1c2632` | 15.30:1 on white |
| Secondary text | `--site-text-soft` | `#3a4757` | 9.46:1 on white |
| Muted metadata | `--site-muted` | `#566476` | 6.03:1 white; 5.68:1 surface |
| Link | `--site-link` | `#17568f` | 7.60:1 white; 7.15:1 surface |
| Link hover | `--site-link-hover` | `#0d3f6e` | — |
| Focus ring | `--site-focus` | `#b45309` | 5.02:1 white; 3px solid, 3px offset |
| Code background | `--site-code-bg` | `#f6f8fa` | subtle tint |
| Code border | `--site-code-border` | `#dbe2ea` | frame |

Supporting tokens: blue scale `--site-blue-50..950`; fonts
`--site-prose-font` (Lora), `--site-ui-font` (Open Sans), `--site-mono-font`;
spacing `--site-space-1..7` (0.25–3rem); radii `4px`, `6px`, `999px`;
`--site-transition: 150ms ease`; `--site-container-max: 72rem`;
`--site-gutter: 1.25rem`; `--site-max-width: 45rem` (prose/main column);
`--site-header-height: 4rem`; `--site-shadow-dialog` (search dialog only).
Upstream Beautiful Jekyll variables are mapped onto these tokens at the end of
`:root`. Breakpoints: 576, 640, 768, 992, 1200 px. Reduced-motion and print
blocks sit at the end of the stylesheet.

Typography:

- Lora: H1–H3, feed titles, article prose, guide and entry titles, tag entry
  links, footer brand.
- Open Sans: H4, eyebrow labels and topic labels (uppercase, letter-spaced), TOC,
  metadata, navigation, buttons, sidebar headings, archive year labels, project
  fact labels, footer links.
- Monospace: inline code, code blocks, file paths, project repository titles.

## Header and navigation (`_includes/nav.html`, `_includes/header.html`)

- Fixed 4rem bar on `rgba(255,255,255,.97)` with a hairline bottom border.
- Brand: **IAM And Beyond** plus tagline `Identity Engineering · Governance ·
  Automation` from `navbar-tagline` in `_config.yml`.
- Links: Guides · Topics · Projects · About · Search (the existing accessible
  dialog trigger). The current page gets a 2px underline and `aria-current="page"`;
  an article marks its Guides parent with `aria-current="true"`.
- Mobile: Bootstrap collapse toggle with `aria-controls`/`aria-expanded`;
  expanded panel stays inside the bar and cannot overflow 320px.
- Inner page header: breadcrumbs, eyebrow, H1, subtitle, meta row, optional
  terminology note, optional framed cover figure. Covers are decorative by
  default (`alt=""`, figure `aria-hidden="true"`); set `cover-alt` in front
  matter when the cover carries information.

## Homepage (`_layouts/home.html`, `_includes/homepage/*`)

```text
+----------------------------------------------------------------------------+
| IAM And Beyond (tagline)                    Guides Topics Projects About Q |
+----------------------------------------------------------------------------+
| Microsoft Identity Engineering, Governance & Automation      (H1)         |
| Practical architecture ... cloud security.                                 |
| [avatar] By Suryendu Bhattacharyya, technical consultant · GitHub · LinkedIn · RSS |
+------------------------------------------+---------------------------------+
| Latest articles              All guides  | FEATURED GUIDE                  |
| [topic] · date · read time               | primary guide title, summary    |
| Title (Lora, linked)                     | Read the guide ->               |
| Short description                        | START HERE (essential guides)   |
| [thumbnail: desktop >= 640px only]       | TOPICS (clusters + counts)      |
| ... 10 newest posts from paginator       | ARCHIVE (years + counts)        |
| Page 1 of 6        Older posts ->        | Chronological archive · Tag index · RSS |
+------------------------------------------+---------------------------------+
| Featured-guide ad slot (unchanged AdSense include)                         |
+----------------------------------------------------------------------------+
| Compact footer: brand/tagline, social icons, nav, copyright               |
+----------------------------------------------------------------------------+
```

- Page 1 uses `paginator.posts` (10 newest). `/page2/`–`/page6/` show
  "All articles — Page N of 6" as H1 plus the same feed and sidebar.
- Feed metadata: cluster short label, date, computed read time, "Reviewed" when
  `last_reviewed` is set. `_includes/post-summary.html` supplies the description:
  `_data/summaries.yml` override (6 curated entries) → `subtitle` →
  `share-description` → the first prose paragraph (4+ words, never the title, a
  heading or a table of contents), cut to 30 words.
- Reading time (`_includes/read-time.html`, 200 wpm, `ceil`) is shared by feed
  cards, `/guides/`, `/topics/`, related guides and the article header.
- Thumbnail = `thumbnail-img` → `cover-img`, `<picture>` WebP + fallback with
  intrinsic dimensions, lazy/async, duplicate hidden link; hidden below 640px.
- Curation in `_data/featured.yml`: `primary`, `essential`, `recommended`,
  `excluded_from_curated`. `home_latest` no longer exists.

## Article layout

```text
+----------------------------------------------------------------------------+
| Home / Guides / <Cluster> / <Title>                                        |
| <CLUSTER LABEL>                                                            |
| <Post Title H1>                                                            |
| <Subtitle>                                                                 |
| By <author> · Published <date> · Reviewed <date> · <n> minute read         |
| [terminology note when legacy terms exist]                                 |
| [framed cover figure]                                                      |
+-----------------------+----------------------------------------------------+
| ON THIS PAGE (sticky) | 45rem prose column                                 |
| - active item marked  | headings, callouts, labeled code frames + copy     |
| - <details> < 1200px  | scrollable tables, lists, figures, blockquotes     |
+-----------------------+----------------------------------------------------+
| TAGS: pill links                                                           |
| Related engineering guides (up to 3; cluster/tag scoring, unchanged)       |
| AdSense slot (post_related_slot)                                           |
| Post pager (Previous / Next)                                               |
| [Comments include when enabled]                                            |
+----------------------------------------------------------------------------+
| Compact footer                                                             |
+----------------------------------------------------------------------------+
```

## Other pages

- `/guides/`: Featured guide → Essential guides → Recommended deep dives, each
  with topic label, date, read time, linked title and description (the featured
  guide also has an explicit "Read the guide" link), followed by the
  chronological archive grouped by year (`#archive-YYYY`) and links to
  Topics/Tag index. As at `master`, the two legacy 2020 samples in
  `excluded_from_curated` are not listed.
- `/topics/`: pillar strip, jump nav, six cluster sections with counts and
  links (`#<cluster-id>`).
- `/projects/`: editorial entries per verified repository (eyebrow, monospace
  title, summary, `<dl>` facts, tag pills, repository and companion guide
  links).
- `/aboutme/`: portrait, positioning, focus areas, certifications, selected
  guides/projects and contact links (existing content).
- `/tags/`: tag index plus anchored sections (`#full-tags-list`).
- `/privacy/`: same header/footer system. `/404.html`: same shared header
  (breadcrumb, `404 error` eyebrow, H1), prose and footer, with the original
  message and illustration; no ad units.
- `.page-shell`: 50rem single column aligned with the header container.

## Component-to-Jekyll mapping

| Component | File(s) | Notes |
| --- | --- | --- |
| Homepage intro / feed / sidebar | `_includes/homepage/{intro,feed,discovery}.html` | Rendered by `_layouts/home.html` |
| Nav / inner header / footer | `_includes/{nav,header,footer}.html` | Overrides of pinned theme includes |
| Article TOC | `_includes/article/toc.html` + `assets/js/site.js` | Unchanged; CSS restyled |
| Code labels, copy button, callouts, tables | `assets/js/site.js` + `assets/css/site.css` | JS unchanged |
| Related guides | `_includes/article/related-posts.html` | Meta class and shared `read-time.html` include |
| Feed summaries | `_includes/post-summary.html`, `_data/summaries.yml` | Shared by homepage feed and `/guides/`; returns entity-decoded, escaped text |
| Reading time | `_includes/read-time.html` | Single 200-wpm formula for cards, archive lists, curated lists and article header |
| Curation | `_data/featured.yml` | Sidebar and `/guides/` |
| Topics / tag mapping | `_data/topics.yml` | Unchanged |
| Projects | `_data/projects.yml` | Unchanged |
| Search | `assets/data/searchcorpus.json`, `assets/js/simple-jekyll-search.min.js` | Corpus excludes `/404.html` by URL (57 entries); search JS unchanged |
| Ads / GA4 | `_includes/{ads,gtag}.html`, `assets/js/analytics.js` | Unchanged |
| Structured data / SEO | `_includes/structured-data.html`, `_includes/head.html` | Unchanged |
| Validator | `scripts/validate_site.py` | Dead `home_latest`/hero checks removed; validates `_data/summaries.yml` (URLs and string values), rejects `/404.html` in the search corpus; allows string `cover-alt` |
| Screenshot script | `scripts/screenshots.cjs` | 10 routes, desktop + mobile |
