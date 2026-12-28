# Skill Utilisation Record

This record separates **available** environment capabilities from what was
actually invoked and applied. No independent sub-agent review took place: the
`subagent` tool failed with `Free usage limit reached: Connect a provider or
subscribe to OpenCode Go...`, so every check and fix in this branch is direct
work by the main agent (self-review).

## Discovery sources checked

- Repository instructions: no `AGENTS.md`, `CLAUDE.md`, `SKILL.md`, `.agents/`,
  or `.claude/` instructions were present at repository root.
- Repository conventions: `docs/AUTHORING.md`, `scripts/validate_site.py`,
  `scripts/test_validate_site.py`, and `.github/workflows/ci.yml`.
- Harness skill catalog (the skill list supplied to the agent) included
  `code-review`, `documentation-writer`, `codebase-design`, `domain-modeling`,
  `tdd`, `simplify`, `chrome-devtools-cli`, `chrome-devtools`, and `ui-test`.
  No dedicated Jekyll/Liquid, WCAG/axe, Lighthouse/CWV, GA4, or Search Console
  skill was present. No skill named `technical-writing` was present.
- Local tools used directly: Ruby 3.3 (`/usr/local/opt/ruby@3.3/bin`), bundled
  Jekyll with the `github-pages` v233 bundle, Python 3.14, Node v24.20.0, and
  local Google Chrome `159.0.8154.113` over CDP. `lighthouse`, `axe`, and a
  `chrome-devtools` CLI binary were not installed.

## Actual application

No `skill` loader invocation is claimed in this record. Guidance from the
catalog was applied directly by the agent where relevant; browser testing used
a custom local Node + Chrome CDP script (`audit_deep.mjs` in the session
scratch directory, outside the repository) rather than a skill CLI.

| Phase | Capability | Skill in catalog? | Invoked as a skill? | What was actually done | Evidence |
| --- | --- | --- | --- | --- | --- |
| Discovery & Design | Architecture / deep modules | `codebase-design` | No | Kept changes behind existing Jekyll seams: `_data/*.yml`, focused `_includes/`, minimal `_layouts/` overrides, `site.css`, `site.js`, and no framework migration. | `DESIGN.md`, `DECISIONS.md` ADR-001/003/005 |
| Discovery & Design | Domain modeling / ADRs | `domain-modeling` | No | Defined four pillars and six tag-mapped clusters without editing posts; recorded reversible/trade-off decisions as ADRs. | `_data/topics.yml`, `CONTENT-STRATEGY.md`, `DECISIONS.md` |
| Documentation | Technical / reference docs | `documentation-writer` | No | Separated baseline, strategy, design, analytics, testing, and handover docs; updated `docs/AUTHORING.md` for curation, metadata, and analytics. | `docs/redesign/*`, `docs/AUTHORING.md` |
| Implementation | Refactoring / clarity | `simplify` | No | Reviewed and tightened JavaScript/Liquid/CSS during direct self-review; no behavior-changing cleanup claimed beyond tested fixes. | `assets/js/site.js`, `assets/css/site.css`, `PROGRESS.md` |
| Testing | Test-first regression coverage | `tdd` | No | Extended the existing Python unittest suite to cover top-level YAML lists and invalid JSON-LD before final verification. | `scripts/test_validate_site.py` (6 tests pass) |
| Browser verification | Chrome DevTools automation | `chrome-devtools-cli`, `chrome-devtools`, `ui-test` | No | Used a zero-dependency Node 24 WebSocket CDP harness against local Chrome 159; 62 routes, 184 route/viewport checks, interactive tests, production-host simulation, 23 screenshots. CLI was not assumed. | `TESTING.md`, `HANDOVER.md`, `audit-report.json` in session scratch |
| Review | Code review | `code-review` | Attempted sub-agent delegation; unavailable | Performed direct two-axis self-review (Standards + Spec) over templates, CSS, JS, data, validator, and docs. Fixed verified defects: hidden homepage pagination, duplicate image attributes, 404 project listing/meta, topics/doc tags mismatch, stale docs. Not an independent second-agent review. | `PROGRESS.md`, `DECISIONS.md`, `HANDOVER.md` |
| Platform | Jekyll / Liquid / GitHub Pages | No dedicated skill | N/A | Inspected pinned remote theme, layouts/includes, plugins, and Pages legacy build; changed only repository files supported by the theme and validated production build. | Build and validator output in `TESTING.md` |
| SEO | Structured data, canonical, RSS, sitemap | No dedicated skill | N/A | Verified metadata, canonicals/`og:url`, JSON-LD on 61 pages, RSS 20 items, sitemap 61 URLs, and baseline URL preservation with Python/XML checks. | `SEO.md`, `TESTING.md` |
| Accessibility | WCAG / keyboard / contrast | No dedicated axe/WCAG skill or CLI | N/A | Checked semantics with `validate_site.py`, computed token contrast in Python, and exercised skip link, TOC, search focus trap, table region, reduced motion, print CSS, and overflow in Chrome CDP. No axe scan was run. | `TESTING.md`, contrast table in `DESIGN.md` |
| Analytics | GA4 guard and events | No dedicated GA4 skill | N/A | Audited upstream `gtag.html`; added localhost/DNT/GPC guard, `assets/js/analytics.js`, privacy documentation; verified production-host event dispatch and suppression in Chrome CDP. Remote GA4 settings were not changed or inspected. | `ANALYTICS.md`, `privacy/index.md`, audit report |
| Performance | Lighthouse / Core Web Vitals | No dedicated skill; binary unavailable | N/A | Measured asset sizes and runtime behavior in Chrome; observed inherited lazy-image layout shift on one untouched post; did not claim Lighthouse scores. | `TESTING.md`, `HANDOVER.md` |
| Deployment | GitHub Actions / GitHub Pages | No dedicated skill | N/A | Preserved `.github/workflows/ci.yml` build/validate/artifact workflow; did not commit, push, or deploy. | `.github/workflows/ci.yml`, `HANDOVER.md` |

## Addendum — Editorial redesign assignment (2026-12-28)

Discovery repeated for this assignment: the global skills directory was found
through the environment configuration at `~/.agents/skills/` (358 entries;
`~/.claude/skills` symlinks and `~/.config/opencode/skills` were also checked),
not just the repository. Relevant `SKILL.md` files read in full:
`code-review`, `codebase-design`, `improve-codebase-architecture`, `simplify`,
`ui-test`, `browser`, `technical-writing`, `unslop`, `writing-for-agents`,
`principle-redesign-from-first-principles`, `principle-subtract-before-you-add`,
`principle-minimize-reader-load`, `principle-experience-first`.

- **Found:** general code review, architecture, simplification, writing and
  testing skills (listed above).
- **Not found:** any dedicated frontend/web-design, design-system, Jekyll/Liquid,
  WCAG/axe or Lighthouse skill — in the global catalog or the repository. None
  is claimed.
- **Applied directly (no skill loader invoked):** first-principles redesign of
  the homepage/page composition; subtraction of six old homepage partials,
  `home_latest`, validator dead code and stale README/AUTHORING guidance;
  reader-load reduction in Liquid (one feed partial, one discovery partial, one
  token layer); adversarial browser checks for overflow, keyboard flow, search,
  TOC, copy and mobile navigation (see `EDITORIAL.md` §5–6).
