# Redesign Execution Plan

Branch: `redesign/identity-engineering-portfolio` (branched from `11100ed`). `master` is untouched until owner review and explicit deployment approval.

**Status (2026-12-27):** Phases 1–12 complete on the uncommitted branch. Final classification: **READY FOR REVIEW**. No commit, push, or deployment has been performed. See `PROGRESS.md`, `TESTING.md`, and `HANDOVER.md` for measured results, limitations, owner decisions, and rollback.

## Phases

| Phase | Objective | Key files | Acceptance criteria | Verification |
| --- | --- | --- | --- | --- |
| 1. Discovery & Audit | Inventory repo, theme, URLs, posts, tags, GA4, SEO, baseline screenshots | `docs/redesign/BASELINE.md`, `SKILLS.md`, `url-inventory-baseline.txt` | Complete factual baseline; 0 tracked code edits | `git status`, `audit-report.json` |
| 2. Architecture & Design | Define data model, tokens, wireframes, content clusters, SEO & analytics specs | `DESIGN.md`, `CONTENT-STRATEGY.md`, `SEO.md`, `ANALYTICS.md`, `TESTING.md`, `DECISIONS.md`, `PLAN.md` | Every change mapped to minimal Jekyll extension seams | Review docs against `validate_site.py` contracts |
| 3. Theme Foundation | Remove Octocat logo, tighten navbar, refine design tokens, clean editorial header, print stylesheet | `_config.yml`, `_includes/nav.html`, `_includes/header.html`, `assets/css/site.css` | Wordmark shown; crisp contrast; no text-over-diagram collision | Jekyll build + screenshot inspection |
| 4. Homepage Redesign | Data-driven curated homepage (hero, featured Cross-Tenant guide, 6 domains, curated guides, latest notes, approach & author card) while preserving `/page2/`..`/page5/` | `_data/featured.yml`, `_data/topics.yml`, `_includes/homepage/*`, `_layouts/home.html`, `index.html` | Page 1 leads with Entra/Identity expertise; all featured links resolve; pages 2–5 preserved | Build + validator + Chrome CDP |
| 5. Article Experience | Clean article header + framed cover diagram, auto-generated accessible TOC, code language labels + copy-to-clipboard, callouts, related articles, breadcrumbs | `_includes/article/*`, `_layouts/post.html`, `assets/js/site.js`, `assets/css/site.css` | Copy buttons work with feedback; TOC anchors valid; related posts relevant & self-excluded | Chrome CDP interactive tests + screenshots |
| 6. Topic Discovery & Search | Add `/topics/`, `/guides/`, enhanced search corpus (subtitles + tags + cluster keywords + `jsonify`) | `topics/index.md`, `guides/index.md`, `_layouts/page.html`, `assets/data/searchcorpus.json`, `assets/js/site.js` | `/topics/` groups 6 clusters cleanly; `/guides/` indexes all engineering guides; `/tags/` preserved | Build + validator + search CDP test |
| 7. Portfolio & Privacy | Elevate `/aboutme/`, create verified `/projects/` from reachable real author repos referenced in `_posts/` (4 reachable; one 404 repo omitted), add `/privacy/` | `aboutme.md`, `_data/projects.yml`, `projects/index.md`, `privacy/index.md` | 0 fabricated facts/projects; every project links real reachable repo + guide | Build + link check + live repo reachability + manual review |
| 8. Technical SEO | Add single clean JSON-LD module (`WebSite`, `Person`, `BlogPosting`, `BreadcrumbList`), preserve canonicals/OG/Twitter/feed/sitemap | `_includes/structured-data.html`, `_includes/head.html` | Valid JSON-LD on every page; 58/58 baseline URLs preserved | Python JSON-LD + URL diff + validator |
| 9. Analytics | Localhost guard in `_includes/gtag.html`, privacy-conscious event helper `assets/js/analytics.js`, delegated tracking for key interactions | `_includes/gtag.html`, `assets/js/analytics.js`, `_includes/footer-scripts.html` or `_config.yml` `site-js` | No GA4 hit on localhost; no duplicate events; no clipboard/PII capture; safe if GA blocked | Chrome CDP tests + code inspection |
| 10. Performance & A11y | Tighten CSS/JS, verify contrast, focus, skip link, reduced motion, lazy images, print CSS | `assets/css/site.css`, `assets/js/site.js`, `scripts/validate_site.py`, `scripts/test_validate_site.py` | 0 overflow across 7 viewports; 0 validator warnings; print CSS verified | Build + validator + unit tests + CDP |
| 11. Comprehensive QA | Run full build, validator, unit tests, URL diff, JSON-LD audit, final screenshots, two-axis code review | `docs/redesign/TESTING.md`, `docs/redesign/PROGRESS.md` | All checks backed by real command output and screenshot inspection | Full suite + visual inspection |
| 12. Handover | Produce final report, deployment steps, rollback steps, updated authoring guide | `docs/redesign/HANDOVER.md`, `docs/AUTHORING.md` | Classified `READY FOR REVIEW` / `READY FOR DEPLOYMENT WITH APPROVAL` / `NOT READY` | Final `git status` & `git diff --stat` |

## Rollback strategy

All work lives on `redesign/identity-engineering-portfolio`. To roll back completely, switch back to `master` (`git checkout master`). If merged later, revert the merge commit with `git revert -m 1 <merge-sha>`. No historical post content or permalinks are deleted or renamed.
