# AGENTS.md — MIM And Beyond (suryendub.github.io)

This file is the quick operating guide for contributors and coding agents working in this repository. The full reference remains [docs/AUTHORING.md](docs/AUTHORING.md).

## Repository overview

- Static Jekyll blog published at https://suryendub.github.io with GitHub Pages branch publishing from `master`, folder `/` (legacy build).
- Theme: pinned remote theme `daattali/beautiful-jekyll@7286eb8478fbd4265a6d2497c2e0f84d9a9326ba`.
- Local customizations live in `_layouts/`, `_includes/`, `assets/css/site.css`, `assets/js/site.js`, and `_data/`. Do not edit the pinned remote theme or vendored files.
- Content: posts in `_posts/` (`YYYY-MM-DD-slug.md`); unpublished drafts in `_drafts/`; standalone pages such as `aboutme.md`, `projects/index.md`, `privacy/index.md`, `tags.html`.
- Editorial data: `_data/featured.yml` (homepage sidebar and `/guides/` curation), `_data/summaries.yml` (feed/guide summary overrides), `_data/topics.yml` (pillars/clusters and tag mapping), `_data/projects.yml` (verified repositories), `_data/image_metadata.yml` (generated image dimensions).
- Design history and verification records: `docs/redesign/HANDOVER.md` and `docs/redesign/PROGRESS.md`.
- CI: `.github/workflows/ci.yml` runs the Jekyll build, validator, unit tests, and non-blocking responsive screenshots. It does not deploy; GitHub Pages rebuilds from `master` after push.

## Local commands

Use Ruby 3.3 with the Pages-compatible bundle. If the default `ruby` is not 3.3, prepend the Ruby 3.3 bin directory and the vendored bundle path:

```bash
PATH="/usr/local/Cellar/ruby@3.3/3.3.14_1/bin:$PATH" BUNDLE_PATH=vendor/bundle bundle exec jekyll build --trace
```

Common tasks:

```bash
# preview at http://127.0.0.1:4000/
PATH="/usr/local/Cellar/ruby@3.3/3.3.14_1/bin:$PATH" BUNDLE_PATH=vendor/bundle bundle exec jekyll serve

# production build
PATH="/usr/local/Cellar/ruby@3.3/3.3.14_1/bin:$PATH" BUNDLE_PATH=vendor/bundle JEKYLL_ENV=production bundle exec jekyll build --trace

# site validation and unit tests (required before commit)
python3 scripts/validate_site.py --site _site
python3 -m unittest discover -s scripts -p 'test_*.py'

# regenerate WebP previews and image metadata after adding/replacing images
python3 scripts/generate_image_variants.py

# optional responsive screenshots (requires Playwright/Chromium)
node scripts/screenshots.cjs
```

## Adding a new article

1. **Create `_posts/YYYY-MM-DD-slug.md`.** The filename date is the publish date and part of the URL (`_posts/2027-01-10-my-topic.md` → `/2027-01-10-my-topic/`). Start from [docs/POST_TEMPLATE.md](docs/POST_TEMPLATE.md).
2. **Add front matter.**

   ```yaml
   ---
   layout: post
   title: "Article title"
   subtitle: "One sentence explaining what the post covers."
   share-description: "One or two sentences for search results and social previews."
   difficulty: Intermediate
   tags: [EntraID, Microsoft Graph, PowerShell, Identity as Code]
   readtime: true
   # cover-img: "/assets/img/my-cover.png"
   # cover-alt: "What the cover shows, when it is an informative diagram."
   # thumbnail-img: "/assets/img/my-thumbnail.png"
   # share-img: "/assets/img/my-share.png"
   ---
   ```

   - `title` is the page H1; never add a second H1 in the body.
   - `share-description` overrides `subtitle` for meta descriptions and social previews.
   - Covers are decorative by default: the article header renders `alt=""` and hides the figure from assistive technology. Set `cover-alt` when the cover is an informative diagram that is not repeated in the body. Body images always need short, descriptive alt text.
   - `last_reviewed: YYYY-MM-DD` is only for evergreen posts that were genuinely re-checked against current Microsoft documentation. It populates the "Reviewed" label and JSON-LD `dateModified`. Never fabricate it.
   - `last-updated`, `related_posts`, `comments`, and `social-share` are optional.
3. **Write the body.**
   - Start with a paragraph or `##` heading; keep heading levels sequential (`##`, then `###`).
   - Label fenced code blocks with a language (`powershell`, `yaml`, `json`, `azurecli`, `liquid`).
   - Wrap code samples containing Liquid syntax (`{{ ... }}` or `{% ... %}`) in `{% raw %}…{% endraw %}`.
   - Link to another post with `{% post_url YYYY-MM-DD-filename %}`.
   - Use real links only; no placeholder URLs such as `](link)`.
4. **Images and media.**
   - Store originals in `assets/img/`; reference them with a leading slash (for example `/assets/img/my-diagram.png`).
   - Use lowercase hyphenated names for new files. Legacy files with spaces must use `%20`.
   - Body images need short, descriptive alt text; empty alt is only for decorative images hidden from assistive technology. Covers follow the policy above: decorative by default, `cover-alt` when informative.
   - After adding or replacing a `cover-img` or `thumbnail-img`, run `python3 scripts/generate_image_variants.py` so `_data/image_metadata.yml` is updated and the validator passes.
   - For video use a poster and `preload="metadata"`; for YouTube embeds add a descriptive `title` to the iframe.
5. **Curate (optional).**
   - The homepage article feed and pagination update automatically in reverse-chronological order. To feature a post in the homepage sidebar or `/guides/`, add a `primary` or `essential` entry with `cluster` and `short_title` to `_data/featured.yml`; `recommended` entries appear on `/guides/` only.
   - If the post introduces a new tag, add it to the relevant cluster in `_data/topics.yml` so it appears under `/topics/`.
   - If the post's subtitle or opening paragraph is not a usable feed/guide summary, add an override keyed by post URL in `_data/summaries.yml`.
   - The chronological archive, `/tags/`, RSS, sitemap, and search corpus update automatically.
6. **Build and validate** using the commands above. Fix all validator errors and warnings before committing.
7. **Commit and push to `master`.** Wait for both the **Site CI** run and the **GitHub Pages** deployment to succeed.

## Editing rules and constraints

- **Historical posts:** do not rewrite or delete existing posts, URLs, or tags unless you are repairing a concrete defect. Visible terminology may be modernized only when it does not change URLs or tag anchors; keep historical context clear.
- **URLs:** the date and slug in the filename define the permalink. Do not rename published files.
- **Curation over code:** change `_data/featured.yml`, `_data/topics.yml`, or `_data/projects.yml` instead of editing HTML/Liquid templates for editorial changes.
- **Theme and styles:** keep local changes in `_layouts/`, `_includes/`, `assets/css/site.css`, and `assets/js/site.js`. Do not modify vendored theme files.
- **Ads and analytics:** `_includes/ads.html` is the only ad include; slot IDs live in `_config.yml`. Do not hard-code slot IDs in layouts or posts. Do not change remote GA4, Cookiebot, or CommentBox settings as part of content work.
- **Search:** keep the pinned local Simple Jekyll Search copy; do not switch to a CDN or `@latest`.
- **Accessibility:** one H1 per page, sequential headings, alt text on body images (informative covers set `cover-alt`; decorative covers are hidden), titles on iframes, accessible names on controls, WCAG AA contrast. New CSS must not reintroduce low-contrast syntax colors.
- **Ad slot CSS:** ad slots must stay visible until AdSense reports `data-ad-status="unfilled"` (or `unfill-optimized`); do not hide units before the request completes.
- **Secrets:** never commit credentials, tokens, tenant IDs, or client secrets. Examples should use placeholders and OIDC/workload identity federation.
- **Technical accuracy:** verify Microsoft Graph endpoints, permissions, enum values, and limits against current Microsoft Learn documentation before publishing; call out documentation discrepancies honestly.

## Definition of done

- [ ] Post file named `YYYY-MM-DD-slug.md` in `_posts/` with valid front matter.
- [ ] No H1 in body; headings sequential; code blocks labeled; Liquid wrapped in `raw` where needed.
- [ ] All images exist under `assets/img/`; body images have alt text; informative covers set `cover-alt`; image variants generated for cover/thumbnail.
- [ ] New tags mapped in `_data/topics.yml`; sidebar/guides curation updated in `_data/featured.yml` if intended.
- [ ] Production build succeeds; `scripts/validate_site.py` reports no errors/warnings; unit tests pass.
- [ ] Changes committed and pushed to `master`; Site CI and Pages deployment both green.
