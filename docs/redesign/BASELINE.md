# Baseline Audit

Captured on branch `redesign/identity-engineering-portfolio`, branched from
commit `11100ed` (`origin/master`), **before any redesign modifications**.
This file is historical baseline evidence; final results are in `TESTING.md`
and `HANDOVER.md`.

## Repository and technology stack

| Item | Verified value |
| --- | --- |
| Repository | `https://github.com/SuryenduB/suryendub.github.io.git` |
| Upstream theme remote | `https://github.com/daattali/beautiful-jekyll.git` (`master` at `7286eb8478fbd4265a6d2497c2e0f84d9a9326ba`) |
| Theme mechanism | `remote_theme: daattali/beautiful-jekyll@7286eb8478fbd4265a6d2497c2e0f84d9a9326ba` (pinned SHA) |
| Ruby (local build) | `/usr/local/opt/ruby@3.3/bin/ruby` (Ruby 3.3.14; default system Ruby is 4.0.7) |
| Dependency bundle | `github-pages ~> 233`, `webrick ~> 1.8` in `Gemfile`, installed in `vendor/bundle/ruby/3.3.0` |
| Plugins | `jekyll-remote-theme`, `jekyll-paginate`, `jekyll-sitemap` |
| Deployment | GitHub Pages legacy branch build from `master`, root `/` (`.github/workflows/ci.yml` validates and uploads artifact only; it does not deploy) |
| Permalink config | `/:year-:month-:day-:title/` |
| Pagination | `paginate: 10` (generates `/`, `/page2/`, `/page3/`, `/page4/`, `/page5/`) |
| Local build command | `PATH="/usr/local/opt/ruby@3.3/bin:$PATH" BUNDLE_PATH=vendor/bundle JEKYLL_ENV=production bundle exec jekyll build --trace` |
| Untracked files preserved | 6 files matching `assets/Screenshot 2026-*.png` (excluded in `_config.yml`) |

## Existing theme overrides and local code

- Layouts overridden: `_layouts/base.html`, `_layouts/home.html`,
  `_layouts/page.html`, `_layouts/post.html`, `_layouts/404.html`.
- Includes overridden/added at baseline: `_includes/head.html`,
  `_includes/header.html`, `_includes/nav.html`, `_includes/search.html`,
  `_includes/ads.html`, `_includes/first-image.html`.
- Inherited from upstream `remote_theme` at baseline: `_includes/footer.html`,
  `_includes/footer-scripts.html`, `_includes/gtag.html`,
  `_includes/gtm_head.html`, `_includes/readtime.html`,
  `_includes/social-share.html`, `_includes/comments.html`,
  `_includes/commentbox.html`, `_includes/social-networks-links.html`,
  `assets/css/beautifuljekyll.css`, `assets/js/beautifuljekyll.js`.
- Local assets at baseline: `assets/css/site.css` (1,454 lines, 32 KB built),
  `assets/js/site.js` (183 lines, 8 KB built),
  `assets/js/simple-jekyll-search.min.js` (8 KB),
  `assets/data/searchcorpus.json` (20 KB built, 57 entries).
- External dependencies loaded by `_layouts/base.html`: Bootstrap 4.4.1 (SRI),
  Font Awesome 6.5.2, Google Fonts (`Lora`, `Open Sans`), jQuery 3.5.1 slim
  (SRI), Popper 1.16.0 (SRI), Bootstrap JS 4.4.1 (SRI).
- Local validator at baseline: `scripts/validate_site.py` (1,325 lines) and
  `scripts/test_validate_site.py` (4 unit tests). Baseline result:
  `Validation passed: 58 HTML pages, 50 posts, 0 warning(s).`

## Content and URL inventory

- Baseline URL inventory saved in `docs/redesign/url-inventory-baseline.txt`
  (**58 built HTML URLs**):
  - 50 posts (including 2 original Beautiful Jekyll sample posts:
    `/2020-02-27-flake-it-till-you-make-it/` and
    `/2020-02-28-sample-markdown/` — preserved per URL-safety policy).
  - 5 pagination pages: `/`, `/page2/`, `/page3/`, `/page4/`, `/page5/`.
  - 3 utility pages: `/aboutme/`, `/tags/`, `/404.html`.
- Unique raw tags across posts: **117 case-sensitive distinct tag strings**
  (**108 distinct after lowercasing**; heavy fragmentation: `EntraID`,
  `ENTRAID`, `Entra ID`, `ENTRA`, `AzureAD`, `Azure AD`,
  `Azure Active Directory`, `MicrosoftEntra`, `Microsoft Entra`, `Powershell`,
  `PowerShell`, `ConditionAccess`, `ConditionalAccess`, etc.).
- Priority articles located in `_posts/`:
  - Cross-Tenant Synchronization: `2023-02-09-cross-sync.md` →
    `/2023-02-09-cross-sync/` (1,224 words, 8 headings, 0 code blocks)
  - Directory Extension Attributes:
    `2024-02-08-directory-extension-attribute.md` →
    `/2024-02-08-directory-extension-attribute/` (2,522 words, 21 code blocks,
    11 headings)
  - Custom Claims Provider (original):
    `2024-01-05-Custom-Claims-Provider.md` →
    `/2024-01-05-Custom-Claims-Provider/` (3,342 words, 6 code blocks)
  - Custom Claims Provider (Azure Spring Clean rewrite, duplicate title):
    `2024-03-05-Azure-SPring-Clean-Custom-Claim-Provider.md` →
    `/2024-03-05-Azure-SPring-Clean-Custom-Claim-Provider/` (3,389 words,
    6 code blocks)
  - Authentication Context (PIM step-up):
    `2023-02-14-Require-Step-Up-Authentication-for-Privilege-Access-with-Azure-AD-Authentication-Context.md`
  - PIM Role Activation (sign-in every time):
    `2024-02-26-SignInEveryTimeRoleActivation.md`
  - Inbound Provisioning API & GitHub Actions:
    `2023-11-25-github-action-for-inbound-api-provisioning.md` (3,658 words,
    4 tables)
  - Conditional Access + Terraform CI/CD:
    `2023-11-09-ca-zero-trust-terraform.md` (5,096 words, 36 code blocks,
    26 headings)
  - Terraform App Registration + Governance:
    `2024-01-30-terraform-azuread-application.md` (1,443 words, 20 headings)
  - OAuth API Authentication:
    `2023-09-30-API-Authentication-with-OAuth-using-Entra-ID.md` (1,809 words)
  - HR-Driven Provisioning Testing (Maester/Pester):
    `2024-12-21-Using-Maester-and-HRProvisioningTests-UnitTest-HR-DrivenProvisioning.md`
    (2,449 words, 12 code blocks, 25 headings)
  - PowerShell Connector for Entra ID:
    `2024-03-01-Powershell-Connector-for-EntraID.md` (4,888 words, 5 code
    blocks, 7 tables, 23 headings)
  - External Collaboration Settings:
    `2024-12-21-extCollaboration.md` (340 words, 4 code blocks)
- Public GitHub repositories linked from inside `_posts/` (inventory time):
  - `https://github.com/SuryenduB/ConditionalAccessforZeroTrustResourcesTerraform`
  - `https://github.com/SuryenduB/terraform-azuread-application`
  - `https://github.com/SuryenduB/MIMPowerShellConnectors`
  - `https://github.com/SuryenduB/EntraID-BulkAPI-Provisioning`
  - `https://github.com/SuryenduB/CustomClaimProvider`
  - **Final-review reachability check (2026-12-26):** the four repositories
    other than `terraform-azuread-application` returned HTTP 200;
    `terraform-azuread-application` returned HTTP 404 and is therefore omitted
    from `/projects/` (companion post unchanged). See `DECISIONS.md` ADR-006.

## Verified baseline visual and functional issues

Captured with local Google Chrome `159.0.8154.113` via CDP against `_site/`
(blocking only analytics/ad hosts so CDN Bootstrap/Font Awesome/Google Fonts
rendered accurately).

1. **Brand logo mismatch:** `title-img: "/assets/img/avatar-icon.png"` rendered
   the GitHub Octocat icon as the top-left site logo instead of the
   `IAM And Beyond` wordmark.
2. **Homepage buries core identity expertise:** Because page 1 is purely
   chronological, 8 of the 10 visible homepage cards were AWS Cookbook posts.
   Cross-Tenant Synchronization, Directory Extension Attributes, Custom Claims
   Providers, Conditional Access as Code, Inbound Provisioning API, and PIM were
   on pages 2–4.
3. **Weak card excerpts:** Several cards displayed raw opening body text such as
   `"Table of Contents"`, `"Here's the Table of Contents (TOC) for the provided
   document:"`, or `"#aws/cookbook/security"`.
4. **Illegible article hero headers over diagrams:** On posts with `cover-img`
   (`cross-sync`, `dir-ext`, `powershell`), large white titles rendered directly
   over busy architecture diagrams, obscuring both text and diagram details.
   The floating circular avatar also overlapped the top edge of the cover image.
5. **Missing article engineering features:**
   - Copy-to-clipboard buttons: `0` across all articles (30 code blocks in AWS
     Cloud Resume Challenge, 21 in Directory Extension Attributes, 36 in
     Conditional Access Terraform).
   - Auto-generated Table of Contents: missing (`hasToc: false`).
   - Related articles: missing (`relatedCount: 0`).
   - Language labels on code blocks: missing.
   - Print stylesheet: missing.
   - Breadcrumb / topic back-navigation: missing.
6. **Fragmented `/tags/` page:** 117 raw tag strings produced a 43,899 px
   desktop (54,045 px mobile) page with near-duplicates (`EntraID` vs
   `ENTRAID` vs `Entra ID` vs `ENTRA`).
7. **Missing structured data:** `jsonld: []` on every page (`WebSite`,
   `Person`, `BlogPosting`, `BreadcrumbList` absent).
8. **GA4 runs on localhost:** Upstream `_includes/gtag.html` initialized
   `gtag('config', 'G-WTK44QM5H0')` unconditionally with no hostname guard, no
   custom engagement events, and no privacy page.
9. **Navigation lacks content discovery paths:** Navbar contained `About Me`,
   generic `Resources` dropdown (external links), `Author's home` (external
   LinkedIn), and an icon-only Search button.
10. **Duplicate article title:** `2024-01-05-Custom-Claims-Provider.md` and
    `2024-03-05-Azure-SPring-Clean-Custom-Claim-Provider.md` shared the exact
    same `<title>` and `og:title` (preserved by owner decision).
11. **Baseline metrics verified:**
    - Horizontal overflow (`overflowX`): `0` px across all tested viewports
      (`320x700`, `375x812`, `390x844`, `768x1024`, `1024x768`, `1280x800`,
      `1440x900`) once Bootstrap CSS loaded.
    - Runtime JS exceptions: `0`.
    - Broken local images: `0`.
    - Search interactive test: `ok: true` (opened, returned results for
      `"Cross-Tenant"`, closed on `Escape`).
    - H1 count: `1` per page.

## Baseline asset payload (`_site/`)

| Asset | Size on disk |
| --- | --- |
| `assets/css/site.css` | 32 KB |
| `assets/css/beautifuljekyll.css` | 24 KB |
| `assets/css/bootstrap-social.css` | 36 KB |
| `assets/js/site.js` | 8 KB |
| `assets/js/beautifuljekyll.js` | 8 KB |
| `assets/js/simple-jekyll-search.min.js` | 8 KB |
| `assets/data/searchcorpus.json` | 20 KB (57 entries) |
| `sitemap.xml` | 7.9 KB |
| `feed.xml` | 19.4 KB |

## Baseline screenshots

Stored in the session scratch directory (outside git working tree) at:
`/Users/macbookpro/.gemini/antigravity/brain/78e6e3e8-2992-4b38-b3ab-adf9cc20a9fe/scratch/screenshots-baseline/`
Files: `home-390.png`, `home-1440.png`, `about-390.png`, `about-1440.png`,
`cross-sync-390.png`, `cross-sync-1440.png`, `dir-ext-390.png`,
`dir-ext-1440.png`, `powershell-390.png`, `powershell-1440.png`,
`aws-1440.png`, `tags-1440.png`, `404-1440.png`, `audit-report.json`.

## Risks, constraints, and open owner decisions

- **Hard constraint — AdSense validator contract:** `scripts/validate_site.py`
  requires the AdSense loader once per non-404 page and the configured slot per
  page (`page_in_article_slot` on pages, `post_related_slot` on posts). Ad
  wiring and IDs were not changed.
- **Hard constraint — URL preservation:** All 58 baseline URLs (including
  `/page2/`..`/page5/` and legacy post slugs) remain present in the final build.
- **Hard constraint — No fabricated facts:** `/projects/` and new pages use
  only facts verified in `aboutme.md`, `_config.yml`, `_posts/`, and live
  repository checks.
- **Open owner decision — Consent / Cookiebot:** No consent banner is active
  (`Cookiebot` remains inactive per `scripts/validate_site.py`). `/privacy/`
  documents services; owner should review EU/EEA/UK consent obligations before
  deployment.
- **Open owner decision — Duplicate Custom Claims post:** Both
  `/2024-01-05-Custom-Claims-Provider/` and
  `/2024-03-05-Azure-SPring-Clean-Custom-Claim-Provider/` are preserved.
- **Open owner decision — Legacy sample posts:**
  `/2020-02-27-flake-it-till-you-make-it/` and
  `/2020-02-28-sample-markdown/` remain untouched to preserve URLs, excluded
  from curated hubs.
- **Measurement limitation:** Lighthouse CLI and Google Search Console are not
  available in this environment; no Lighthouse scores or Search Console
  rankings are claimed.
