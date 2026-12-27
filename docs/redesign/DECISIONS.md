# Architecture Decisions (ADR Log)

Lightweight records for decisions with real trade-offs or that would be
surprising without context. Implementation state is recorded in `PROGRESS.md`
and `HANDOVER.md`.

## ADR-001: Extend Beautiful Jekyll rather than replace the theme or migrate frameworks
- **Decision:** Keep Jekyll, GitHub Pages legacy branch build, and `remote_theme: daattali/beautiful-jekyll@7286eb8478fbd4265a6d2497c2e0f84d9a9326ba`. Extend through `_data/`, focused `_includes/`, minimal `_layouts/` overrides, `assets/css/site.css`, and `assets/js/site.js`.
- **Context:** The site already had a passing CI validator, pagination, RSS, sitemap, and local accessible CSS/JS. Replacing the theme or migrating to a JavaScript framework would risk URLs, AdSense wiring, and owner maintainability.
- **Options considered:** (a) Migrate to Astro/Next.js/Hugo; (b) Replace Beautiful Jekyll with another Jekyll theme; (c) Extend Beautiful Jekyll in place.
- **Chosen approach:** (c).
- **Reason:** Smallest coherent change preserving all 58 baseline URLs, single-owner maintainability, and GitHub Pages compatibility.
- **Trade-offs:** Inherits Bootstrap 4.4.1 CSS/JS baseline and pinned theme behavior.
- **Rollback:** While uncommitted, switch back to `master` and remove only the new redesign files (preserve pre-existing user screenshot files); after a merge, `git revert -m 1 <merge-sha>`.

## ADR-002: Editorial light theme with print stylesheet instead of full dark mode
- **Decision:** Keep a high-contrast light editorial palette and add `@media print` styles; defer full dark mode.
- **Context:** Beautiful Jekyll `7286eb8` does not ship dark mode, and Bootstrap 4.4.1 + Rouge syntax highlighting hardcode many light-mode rules.
- **Options considered:** (a) Add CSS-variable + JS toggle dark mode across Bootstrap 4, Rouge, and tables; (b) Keep refined light editorial palette + print stylesheet.
- **Chosen approach:** (b).
- **Reason:** Avoids a large, brittle override surface and unverified dark-mode contrast regressions in this iteration while keeping technical reading and printing crisp.
- **Trade-offs:** No dark-mode toggle (deferred future work).
- **Rollback:** N/A (can be layered later using existing CSS custom properties).

## ADR-003: Non-destructive topic clusters via `_data/topics.yml` instead of bulk-editing 50 posts
- **Decision:** Define four pillars and six content clusters in `_data/topics.yml`, mapping each cluster to existing post tags (case-insensitive), leaving all 50 historical post files unmodified.
- **Context:** Existing posts contain 117 case-sensitive raw tag strings (108 distinct after lowercasing; e.g. `EntraID`, `ENTRAID`, `Entra ID`, `ENTRA`, `AzureAD`, `Azure AD`, `Azure Active Directory`). Bulk-rewriting 50 posts risks noisy diffs, broken `/tags/#...` anchors, and unintended metadata drift.
- **Options considered:** (a) Bulk-rewrite tags in all 50 Markdown files; (b) Map existing tags into canonical clusters via `_data/topics.yml`.
- **Chosen approach:** (b).
- **Reason:** Zero risk to historical posts and `/tags/` anchors; one YAML file is easy for one owner to edit.
- **Trade-offs:** Raw `/tags/` still displays historical tags (preserved for backward compatibility), while `/topics/` presents the curated taxonomy. Five posts (legacy samples and off-topic notes) match no cluster intentionally.
- **Rollback:** Delete `_data/topics.yml`, `topics/index.md`, and topic-cluster include usage.

## ADR-004: Clean editorial article header above framed cover diagram
- **Decision:** Stop overlaying giant white `<h1>` titles on top of `cover-img` architecture diagrams. Render title, subtitle, eyebrow/pillar, publication metadata, and breadcrumb in a light header band, followed by the cover image inside a framed `<figure>` with known dimensions from `_data/image_metadata.yml` where available.
- **Context:** Baseline screenshots (`cross-sync-1440.png`, `dir-ext-1440.png`, `powershell-390.png`) showed illegible white titles competing with technical diagrams.
- **Options considered:** (a) Darken gradient overlay enough to hide diagram behind text; (b) Separate header text from the diagram cleanly.
- **Chosen approach:** (b).
- **Reason:** Makes both title (dark navy `#0B1F3A` on white is 16.52:1) and diagram readable; preserves original cover asset URLs.
- **Trade-offs:** Tall cover diagrams sit slightly lower on initial viewport; CSS constrains cover display cleanly without cropping.
- **Rollback:** Revert `_includes/header.html` and header/cover rules in `assets/css/site.css`.

## ADR-005: Data-driven homepage curation using immutable post URLs (`_data/featured.yml`)
- **Decision:** Reference curated posts by immutable post URL (for example `/2023-02-09-cross-sync/`) in `_data/featured.yml`; validate every reference in `scripts/validate_site.py`.
- **Context:** Using URLs requires zero bulk edits to historical post files (no front-matter `content_id:` migration) and matches Jekyll's `where: "url", ...` lookup.
- **Options considered:** (a) Add `content_id` to all 50 posts; (b) Key `_data/featured.yml` by immutable post URL.
- **Chosen approach:** (b).
- **Reason:** No historical post edits, and URLs are guaranteed immutable by the URL preservation contract. Validator fails loudly if a curated URL breaks.
- **Trade-offs:** Renaming a post URL would require updating `_data/featured.yml` (caught by CI).
- **Rollback:** Revert `_data/featured.yml` and `_layouts/home.html`/`_includes/homepage/` partials.

## ADR-006: Verified `/projects/` derived only from reachable repositories linked inside `_posts/`
- **Decision:** Populate `_data/projects.yml` only with actually reachable `github.com/SuryenduB/*` repositories linked directly from published guides, labeling demo/reference status only where stated by the author.
- **Context:** Prompt prohibits fabricating projects or outcomes. Five repositories were referenced in posts during baseline inventory; final reachability checked on 2026-12-26 returned HTTP 200 for four and HTTP 404 for `https://github.com/SuryenduB/terraform-azuread-application`. That repository is not listed on `/projects/` or its metadata. The referencing post remains untouched.
- **Options considered:** (a) Leave `/projects/` unpublished; (b) Publish `/projects/` with the 5 referenced repositories; (c) Publish `/projects/` with only the 4 verified reachable repositories.
- **Chosen approach:** (c).
- **Reason:** Makes only verifiable claims to hiring managers without rewriting historical posts.
- **Trade-offs:** One old post links to a repository that is currently 404; if it is restored publicly later, the owner may re-add it after re-verifying the URL and content.
- **Rollback:** Remove `projects/index.md`, `_data/projects.yml`, the Projects navigation link, and project styles.

## ADR-007: Guard GA4 on local/dev hosts and use a dedicated privacy-conscious event helper
- **Decision:** Override `_includes/gtag.html` to skip loading/configuring GA4 on localhost, loopback, `*.localhost`, `*.local`, and `file:` origins, and when Do Not Track or Global Privacy Control is set. Add `assets/js/analytics.js` (loaded before `site.js` via `site-js`) exposing `window.mimTrackEvent` and delegated event listeners.
- **Context:** Upstream `_includes/gtag.html` sent hits unconditionally even during local preview/testing and had no custom engagement events or privacy disclosure.
- **Options considered:** (a) Leave upstream `gtag.html` untouched; (b) Override with host/DNT/GPC guard, safe event helper, and `/privacy/` documentation.
- **Chosen approach:** (b).
- **Reason:** Prevents local/test pollution of GA4, never captures clipboard text, code contents, raw search query, or PII, fails silently when blocked, and documents events for owner verification in DebugView. Remote GA4 settings are untouched.
- **Trade-offs:** One small local override (`_includes/gtag.html`) to review on future upstream theme upgrades; `site.gtag` remains in rendered markup so the existing validator contract passes.
- **Rollback:** Delete `_includes/gtag.html`, `assets/js/analytics.js`, remove `analytics.js` from `site-js`, and revert `/privacy/` + analytics docs.

## ADR-008: Preserve historical duplicate title and legacy sample posts
- **Decision:** Keep both Custom Claims Provider posts with their existing titles and URLs, and retain both original Beautiful Jekyll sample posts.
- **Context:** URL-preservation and no-silent-article-rewrites constraints; baseline SEO audit found the duplicate title.
- **Options considered:** (a) Rewrite one title or canonicalize/redirect; (b) Preserve content and record owner decision.
- **Chosen approach:** (b).
- **Reason:** Avoids unapproved content/SEO changes and maintains every old link.
- **Trade-offs:** Search engines still see two posts with identical titles until the owner decides.
- **Rollback:** N/A (no post edits were made).
