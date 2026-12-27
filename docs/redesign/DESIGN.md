# Design System and Architecture Specification

## Visual direction

Inspired by Microsoft Learn technical documentation, calm engineering publications, and restrained developer portfolios. Built strictly on top of Beautiful Jekyll (`Open Sans` UI font + `Lora` prose font + system monospace stack) with zero new external font requests and zero frontend frameworks.

## Design tokens (`assets/css/site.css`)

| Role | Token | Value | Contrast note |
| --- | --- | --- | --- |
| Primary background | `--site-bg` | `#FFFFFF` | Base |
| Secondary surface | `--site-surface` | `#F5F7FA` | Subtle separation |
| Border | `--site-border` | `#DCE3EC` | Hairline dividers |
| Strong border | `--site-border-strong` | `#637789` | 4.64:1 on white / 4.32:1 on surface (≥3:1 for interactive borders) |
| Primary heading | `--site-blue-950` | `#0B1F3A` | >15:1 on white |
| Brand navy | `--site-blue-900` | `#12345B` | >11:1 on white |
| Primary accent | `--site-blue-700` | `#1B5E9E` | >6.3:1 on white |
| Body text | `--site-text` | `#1A2430` | >14:1 on white |
| Secondary text | `--site-text-soft` | `#334155` | >9.8:1 on white |
| Muted metadata | `--site-muted` | `#4E5D70` | >6.4:1 on white |
| Link | `--site-link` | `#175996` | >6.8:1 on white |
| Link hover | `--site-link-hover` | `#0E3F6E` | >10:1 on white |
| Focus ring | `--site-focus` | `#B45309` | High visibility amber, 3px solid |
| Code background | `--site-code-bg` | `#F4F6F9` | Subtle tint |
| Code border | `--site-code-border` | `#D7E0EA` | Crisp frame |
| Reading width | `--site-max-width` | `76ch` (slightly wider for GUIDs, Graph URLs, PowerShell, Terraform) | ~820px |
| Container width | `--site-container-max` | `72rem` | Calm desktop rhythm |

## Navigation model

Desktop and mobile top bar (`_includes/nav.html` + `_config.yml`):
- Brand wordmark (text, no Octocat `title-img`): **MIM And Beyond**
- Links: **Guides** (`/guides/`) · **Topics** (`/topics/`) · **Projects** (`/projects/`) · **About** (`/aboutme/`)
- Accessible **Search** button (`aria-controls`, `aria-expanded`, `aria-haspopup="dialog"`, visible icon + label on desktop and mobile)
- Avatar removed from overlapping bar on article/page headers so navigation stays compact (56–64 px). Author portrait moves cleanly into the About section & homepage author card where it adds genuine credibility.

## Homepage wireframe (Page 1 only; `/page2/`..`/page5/` preserve archive pagination)

```text
+-------------------------------------------------------------------+
| MIM And Beyond            Guides  Topics  Projects  About  Search |
+-------------------------------------------------------------------+
| IDENTITY ENGINEERING · GOVERNANCE · AUTOMATION                    |
| Microsoft Identity Engineering, Governance & Automation           |
| Practical architecture, implementation, and troubleshooting       |
| guides for enterprise identity engineers.                         |
| [Explore engineering guides]  [About the author]  GitHub LinkedIn |
+-------------------------------------------------------------------+
| FEATURED ENGINEERING GUIDE                                        |
| +---------------------------------------------------------------+ |
| | [Framed preview] | Cross-Tenant Synchronization               | |
| |                  | Architecture, provisioning, B2B collab.    | |
| |                  | [Read the guide ->]   5 min read · Feb 2023| |
| +---------------------------------------------------------------+ |
+-------------------------------------------------------------------+
| FOUR ENGINEERING PILLARS / EXPLORE BY DOMAIN                      |
| [Entra ID]          [Identity Provisioning]  [Identity Security]  |
| [PowerShell/Graph]  [Identity as Code]       [Hybrid & Cloud IAM] |
+-------------------------------------------------------------------+
| ESSENTIAL ENGINEERING GUIDES (curated via _data/featured.yml)     |
| [Directory Extensions]      [Custom Claims Provider]              |
| [HR Provisioning + Maester] [Conditional Access as Code]          |
| [Inbound Provisioning API]  [PIM Authentication Context]          |
+-------------------------------------------------------------------+
| LATEST ENGINEERING NOTES (4 recent, deduplicated)  [All 50 ->]    |
+-------------------------------------------------------------------+
| ENGINEERING APPROACH & AUTHOR CARD                                |
| Suryendu Bhattacharyya · Technical Consultant · Microsoft IAM     |
| [About & certifications]  [Verified repos]  GitHub · LinkedIn     |
+-------------------------------------------------------------------+
| Footer: Social links · Copyright · Privacy · Edit page            |
+-------------------------------------------------------------------+
```

## Article layout wireframe

```text
+-------------------------------------------------------------------+
| Home / Topics / <Primary Pillar>                                  |
| <Pillar Label>                                                    |
| <Post Title H1 — crisp dark navy on white band>                   |
| <Subtitle>                                                        |
| Author · Published Date · Read Time · [Tags]                      |
+-------------------------------------------------------------------+
| [Framed Cover Diagram — clean border, no overlapping text]        |
+-------------------------------------------------------------------+
| +-----------------------+  +------------------------------------+ |
| | On this page (TOC)    |  | Article body (76ch readable width) | |
| | - Sticky on >=1200px  |  | - Language-labeled code blocks     | |
| | - Collapsible <details|  | - Copy button + live status        | |
| |   on mobile/tablet    |  | - Scrollable wide tables/code      | |
| +-----------------------+  | - Styled callout boxes             | |
|                            +------------------------------------+ |
+-------------------------------------------------------------------+
| Related Engineering Guides (up to 3 cluster/tag matches)          |
| Post pager (Previous / Next) + AdSense slot + Optional Comments   |
+-------------------------------------------------------------------+
```

## Component-to-Jekyll mapping

| Component | File(s) | Extension seam |
| --- | --- | --- |
| Featured data | `_data/featured.yml` | Pure YAML data |
| Topics/pillars/clusters | `_data/topics.yml` | Pure YAML data |
| Verified projects | `_data/projects.yml` | Pure YAML data |
| Homepage sections | `_includes/homepage/*.html` | Called from `_layouts/home.html` when `paginator.page == 1` |
| Article header & breadcrumb | `_includes/header.html` | Existing override updated cleanly |
| Article TOC | `_includes/article/toc.html` + `assets/js/site.js` | Built dynamically from rendered H2/H3 headings with fallback `<details>` |
| Code labels & copy button | `assets/js/site.js` + `assets/css/site.css` | Progressive enhancement, safe DOM APIs (no `innerHTML`), Clipboard API + execCommand fallback |
| Related guides | `_includes/article/related-posts.html` | Deterministic scoring by explicit `related_posts`, cluster match, shared tags |
| Structured data | `_includes/structured-data.html` | Included once in `_includes/head.html` |
| GA4 guard & events | `_includes/gtag.html` + `assets/js/analytics.js` | Localhost guard + privacy-conscious delegated tracking |
| New pages | `guides/index.md`, `topics/index.md`, `projects/index.md`, `privacy/index.md` | Use existing `layout: page` |
