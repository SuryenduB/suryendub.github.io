# Authoring guide for MIM And Beyond

This guide explains how to add posts and media to this repository. The site is
a static Jekyll site. GitHub Pages builds the `master` branch from the
repository root (`/`) with the legacy branch build. Do not add a deployment
workflow. Merge to `master` only after review and a green CI run.

## Before you start

Use Ruby 3.3 and the Pages-compatible bundle:

```bash
bundle install
JEKYLL_ENV=production bundle exec jekyll build
bundle exec jekyll serve
```

The local preview runs at `http://127.0.0.1:4000/`. The production build writes
to `_site/`.

## Add or edit a post

1. Copy [`docs/POST_TEMPLATE.md`](POST_TEMPLATE.md).
2. Put the copy in `_posts/` and rename it to `YYYY-MM-DD-slug.md`. The date in
   the filename is the post date and part of the URL.
3. Keep the wording, permalink, tags, and external links of existing posts.
   Only change text when you are repairing a defect.
4. Build the site and run the validator before you commit.

Files in `_drafts/` are not published. Two old `_posts` files that had no front
matter were moved to `_drafts/` so Jekyll does not publish them by default. A
draft can have any name. Run `bundle exec jekyll build --drafts --future` if you
need to preview drafts locally.

## Front matter

Every published post needs YAML front matter with the two `---` lines. The
site defaults posts to `layout: post`, but set it explicitly in new posts.

| Field | Required | Purpose |
| --- | --- | --- |
| `title` | Yes | Post title. The layout renders it as the only H1. Do not add another H1 in the body. |
| `subtitle` | No | Short summary under the title and a fallback meta description. |
| `share-description` | No | Description for search engines and social previews. It overrides `subtitle` and the content excerpt. |
| `cover-img` | No | Wide image at the top of a post. It can be one path or a list of paths (or path/caption pairs). |
| `cover-alt` | No | Alt text for `cover-img`. When omitted, the cover is decorative (`alt=""`, figure `aria-hidden="true"`). Set it when the cover is an informative diagram that is not repeated in the body. |
| `thumbnail-img` | No | Image shown beside the post in the desktop homepage article feed (page 1 and archive pages). If it is missing, the feed uses `cover-img`. Set `thumbnail-img: ""` to disable the feed image. |
| `share-img` | No | Image for social sharing. |
| `tags` | No | Inline list, for example `[EntraID, Identity]`. Tags feed the home page, post pages, and `/tags/`. |
| `readtime` | No | Show the reading time in the post header. Defaults to `true` for all posts (matching home-page cards); set `false` to hide it. |
| `last-updated` | No | Date to show after the original date, for example `2026-01-15`. |
| `last_reviewed` | No | Date when technical content was genuinely reviewed, for example `2026-12-25`. Also populates `dateModified` in JSON-LD. |
| `difficulty` | No | Optional label shown in the post header metadata row (for example `Intermediate`). |
| `eyebrow` | No | Short uppercase label shown above a page title (used by new utility pages; not required for posts). |
| `related_posts` | No | Optional list of explicit related post URLs (for example `["/2023-02-09-cross-sync/"]`). Takes priority over cluster and tag matching. |
| `comments` | No | Set `true` to enable comments for a post. Default is `false`. |
| `social-share` | No | Set `true` to show share buttons. Default is `false`. |

## Curating the homepage, topics, and projects

You do not need to edit HTML or Liquid to change editorial curation:

- **Homepage and guide curation:** edit `_data/featured.yml` (keys: `primary`, `essential`, `recommended`, `excluded_from_curated`). The homepage article feed is chronological (from the paginator) and the homepage sidebar features `primary` plus `essential`. The same entries drive `/guides/`. All URLs are validated by `scripts/validate_site.py`.
- **Feed and guide summaries:** `_includes/post-summary.html` uses an override from `_data/summaries.yml` first, then `subtitle`, then `share-description`, then the first prose paragraph (cut to 30 words). The include returns entity-decoded, HTML-escaped text; print it without a second `escape` filter. Add an override keyed by post URL to replace a missing, duplicated or weak subtitle or opening paragraph. Override URLs and non-empty string values are validated by `scripts/validate_site.py`.
- **Content review dates:** add `last_reviewed: YYYY-MM-DD` only after genuinely checking an evergreen article against current Microsoft documentation. The date appears in the article header and homepage feed metadata, and in JSON-LD `dateModified`; add a short review note in the article when current guidance or portal labels have changed.
- **Engineering pillars & content clusters:** edit `_data/topics.yml`. Clusters match post tags case-insensitively without altering historical posts or `/tags/#...` anchors.
- **Verified repositories (`/projects/`):** edit `_data/projects.yml`. Only list real repositories linked to companion articles.
- **Privacy notice (`/privacy/`):** update `privacy/index.md` if you add or remove external analytics, advertising, or comment providers.

Other Beautiful Jekyll fields such as `author`, `show-avatar`, `nav-short`,
`gh-repo`, and `gh-badge` are also available. See the
[upstream parameter reference](../README.md#supported-parameters).

### Metadata fallbacks

The document head uses these values in order:

- **Description:** `share-description`, then `subtitle`. Non-home pages then use
  the content excerpt followed by the site `description` from `_config.yml`; the
  home layout uses `site.description` before any content excerpt.
- **Sharing image:** `share-img`, then `cover-img`, then `thumbnail-img`, then
  `default_share_image` from `_config.yml` (`/assets/img/share-default.png`).

`/aboutme/` sets `share-description` so its search and social preview do not
depend on an excerpt. The home page uses its `site.description` setting.

## Images and media

- Put images in `assets/img/`. Use an absolute site path that starts with a
  leading slash, for example `/assets/img/my-diagram.png`.
- Use lowercase file names with hyphens for new images. Do not use spaces in
  front-matter image paths. Existing legacy files with spaces stay valid when
  the URL uses `%20`.
- Every local image path in front matter and in the post body must point to an
  existing file. Do not use `~/` paths or relative paths without a leading
  slash.
- Put `cover-img` and `thumbnail-img` through the image variant helper after
  you add or replace the original image. The helper writes a WebP copy next to
  the original, records the intrinsic width and height, and updates
  `_data/image_metadata.yml`:

  ```bash
  python3 -m pip install pillow
  python3 scripts/generate_image_variants.py
  python3 scripts/generate_image_variants.py --force   # rebuild all previews
  ```

  The helper corrects EXIF rotation, flattens transparency onto white, and
  bounds WebP previews to 800 px in the largest dimension. The home page uses
  `<picture>` with the WebP source and the original image as a fallback, plus
  `width`, `height`, `loading="lazy"`, and `decoding="async"`.
  The original image URL stays available.

- Content images in posts should have short, descriptive alt text. Covers are
  decorative by default (the header renders `alt=""` and hides the figure from
  assistive technology); set `cover-alt` when the cover carries information.
  Empty alt text is allowed only for decorative images that are hidden from
  assistive technology by a parent with `aria-hidden="true"`.
- For video, use a poster image and `preload="metadata"`:

  ```html
  <video controls preload="metadata" poster="/assets/img/posters/demo.jpg" width="640" height="360">
    <source src="/assets/img/demo.mp4" type="video/mp4">
    Your browser does not support the video tag.
  </video>
  ```

  Create a poster from a video frame with ffmpeg:

  ```bash
  ffmpeg -ss 1 -i assets/img/demo.mp4 -frames:v 1 -vf "scale=640:-2:flags=lanczos" -q:v 4 assets/img/posters/demo.jpg
  ```

  Existing videos keep their original files and URLs. Their posters live in
  `assets/img/posters/`.

- For YouTube embeds, add a descriptive `title` attribute to the `<iframe>`.

## Writing rules

- Do not add a second title heading. The post layout already renders the title
  as the page H1. Start the body with a paragraph or an `##` heading.
- Use one H1 per page. Do not skip heading levels in navigation or page copy.
- For a link to another post, use its date and file name:
  `[Post title]({% post_url 2024-03-01-Powershell-Connector-for-EntraID %})`.
- Use standard Markdown links with a scheme (`https://...`), an internal path
  (`/tags/`), or a `{% post_url %}` tag. Do not use placeholder links such as
  `](link)`.
- Some legacy code samples show Liquid syntax. Keep those lines inside
  `{% raw %}` and `{% endraw %}`. Do not wrap normal post links in raw tags.
- Keep tables wide enough to read on desktop; `assets/js/site.js` wraps wide
  tables so they scroll on small screens. Use short code lines in code blocks
  for the same reason.
- The design layer is `assets/css/site.css`. The small behavior layer is
  `assets/js/site.js`. Do not edit the pinned remote theme copy in vendored
  files; keep local changes in these site files and the local layouts/includes.

## Ads, analytics, and search

- `_config.yml` has one `ads` mapping: `client`,
  `page_in_article_slot`, and `post_related_slot`. `_includes/ads.html` is the
  only ad include. `_includes/head.html` calls it once with `script=true` to
  load the AdSense script once per page. The 404 page uses a separate layout
  and does not load ads.
- Layouts call the same include for slots:

  ```liquid
  {% include ads.html slot=site.ads.post_related_slot format="autorelaxed" %}
  ```

  Keep the slot IDs in `_config.yml`. Do not hard-code them in layouts or posts.
- The local `_includes/gtag.html` guard skips loading GA4 on localhost and when
  Do Not Track or Global Privacy Control is enabled. `assets/js/analytics.js`
  (loaded before `site.js` through `site-js` in `_config.yml`) sends the
  documented privacy-conscious interaction events and is a safe no-op when GA4
  is unavailable. Do not change remote GA4 settings from this repository.
- Do not activate or change Cookiebot or CommentBox as part of content work.
  Their configuration stays in `_config.yml` and the existing includes.
- Search uses the pinned local copy of Simple Jekyll Search 1.10.0 in
  `assets/js/simple-jekyll-search.min.js` and the existing search corpus at
  `assets/data/searchcorpus.json` (57 entries; `/404.html` is excluded by URL).
  Do not switch back to a CDN or `@latest`.

## Build and checks

Run the production build and the validator:

```bash
JEKYLL_ENV=production bundle exec jekyll build --trace
python3 scripts/validate_site.py --site _site
python3 -m unittest discover -s scripts -p 'test_*.py'
```

`scripts/validate_site.py` checks:

- Post file names and front matter, including required fields, image paths,
  tag lists, and the `_data/image_metadata.yml` entries for cover/thumbnail
  images.
- Local media references in posts, including images, videos, and posters.
- Built pages exist: home, About, tags, 404, RSS, sitemap, and search corpus.
- Internal links, fragments, and local asset URLs resolve.
- HTML and accessibility checks for every page: one H1, image alt text,
  iframe titles, button and link names, duplicate IDs, duplicate meta tags,
  and heading order. The home, About, tags, and long-post pages also get
  skip-link and landmark smoke checks.
- Social metadata, search dialog markup, and the single AdSense script and
  configured slots.
- Drafts are not present in the built site or search corpus.

Pull requests run the same build in CI with Ruby 3.3 and the
`github-pages` v233 bundle, then run the validator, upload the `_site`
artifact, and capture responsive desktop/mobile screenshots. Screenshots are
best-effort review artifacts in the `responsive-screenshots` workflow
artifact. The job has a time limit, and a missing screenshot set adds a
warning to the workflow summary without failing the build. To run them locally:

```bash
npm install --no-save playwright
npx playwright install chromium
node scripts/screenshots.cjs
```

Set `CHROME_PATH` if you want to use an installed Chrome:

```bash
CHROME_PATH="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" node scripts/screenshots.cjs
```

The script starts a local static server on `127.0.0.1` and writes PNG files to
`screenshots/`, which is ignored by Git.

## Publishing and rollback

- Publishing uses the repository's GitHub Pages branch source:
  `master`, folder `/`, legacy build. The workflow in
  `.github/workflows/ci.yml` only builds, validates, uploads an artifact, and
  takes screenshots. It does not deploy.
- After checks pass, merge the change to `master`. GitHub Pages rebuilds the
  site and serves it at `https://suryendub.github.io/`.
- To roll back, revert the relevant commit or pull request. If you need to
  return to the old theme pin, set `remote_theme` back to
  `daattali/beautiful-jekyll@6.0.1` and remove the local design files that
  depend on the newer theme.
