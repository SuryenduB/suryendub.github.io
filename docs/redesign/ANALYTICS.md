# Analytics Instrumentation and Verification Guide

Implementation verified locally on 2026-12-26/27; see `TESTING.md` and `HANDOVER.md` for raw results. Remote GA4 settings (measurement ID, property configuration, key events) were not changed.

## Baseline audit

- Measurement ID: `G-WTK44QM5H0` configured in `_config.yml` (`gtag:`).
- Baseline loader: upstream `_includes/gtag.html` loaded `gtag.js` unconditionally on every page including `localhost` / `127.0.0.1` previews.
- Custom events: none.
- Consent banner: none active (`Cookiebot` must remain inactive per `scripts/validate_site.py` and `docs/AUTHORING.md`).
- Privacy page: none existed.

## Changes implemented

1. **Localhost/dev safeguard (`_includes/gtag.html`):**
   - Keeps `G-WTK44QM5H0` configured cleanly for production (`suryendub.github.io`).
   - Skips loading `gtag.js` and skips `gtag('config', ...)` on `localhost`, `127.0.0.1`, `[::1]`, `*.localhost`, `*.local`, and `file:` origins. Sets `window.__mimGaDisabled = true` on suppressed loads for test verification.
   - Skips loading `gtag.js` and custom events entirely when `Do Not Track` (`navigator.doNotTrack === '1'` / `window.doNotTrack === '1'`) or `Global Privacy Control` (`navigator.globalPrivacyControl === true`) is enabled.
   - Fails safely if ad blockers block `googletagmanager.com`. The optional CommentBox include is guarded so a blocked CDN does not throw a runtime error.
2. **Event helper (`assets/js/analytics.js`):**
   - Single reusable API: `window.mimTrackEvent(name, params)`.
   - Never throws if `gtag` is absent or blocked.
   - Never sends duplicate events for scroll thresholds (`75%`, `90%`) within a page view.
   - Never collects clipboard text, code contents, search query strings (to prevent accidental personal data capture — records `result_count` only), email addresses, or full URLs with query strings/tokens.
   - Honors `navigator.doNotTrack === '1'` and `navigator.globalPrivacyControl === true` by skipping custom event dispatch.
3. **Privacy page (`privacy/index.md`):**
   - Lists actual services configured on the site (GitHub Pages hosting, Google Analytics 4, Google AdSense, optional CommentBox on opted-in posts, Google Fonts/CDN assets) without making unsupported legal claims.

## Event taxonomy

| Event name | Trigger | Parameters (privacy-conscious) |
| --- | --- | --- |
| `article_scroll_75` | Reader scrolls past 75% of `<article>` (once per view, articles >= 600px) | `article_path`, `threshold: 75` |
| `article_scroll_90` | Reader scrolls past 90% of `<article>` (once per view, articles >= 600px) | `article_path`, `threshold: 90` |
| `code_copy` | Reader clicks a code-block copy button | `article_path`, `language` (no code text!) |
| `featured_article_click` | Click on `[data-track="featured-article"]` | `article_path`, `placement` |
| `related_article_click` | Click on `[data-track="related-article"]` | `article_path`, `destination_path` |
| `topic_click` | Click on `[data-track="topic"]` | `topic_id`, `placement` |
| `github_click` | Outbound click to `github.com` | `link_host`, `placement` |
| `linkedin_click` | Outbound click to `linkedin.com` | `link_host`, `placement` |
| `rss_click` | Click on `/feed.xml` link | `placement` |
| `search_used` | Debounced search interaction when query length >= 2 | `result_count` (never the raw query text!) |
| `search_result_click` | Click on a search result link | `destination_path` |
| `contact_click` | Click on `mailto:` link | `placement` |

## Candidate GA4 Key Events (do NOT auto-configure remotely)

Owner may review and mark selectively in the GA4 Admin UI after verifying real data:
- `github_click`
- `contact_click`
- `article_scroll_90`

Marking too many events as key events inflates engagement/conversion metrics.

## EU/EEA privacy and consent review requirement

> **Owner review required:** This static site currently loads Google Analytics 4 (`G-WTK44QM5H0`) and Google AdSense (`ca-pub-6776130696938350`) without an active consent management platform (CMP). If you serve visitors in the EEA/UK, review whether prior consent is required under your compliance model before publishing new tracking events or keeping unconditional analytics/ads enabled. No legal basis is claimed here, and no consent banner has been fabricated.

## How to verify in GA4 DebugView (after deploying to production)

1. Deploy only after review and owner approval.
2. Open Chrome with the Google Analytics Debugger extension enabled (or add `?gtm_debug=1` / GA4 debug mode via Tag Assistant).
3. In GA4, open **Admin → Data display → DebugView**.
4. Visit `https://suryendub.github.io/`, click the featured Cross-Tenant Synchronization guide, verify `featured_article_click`.
5. On `/2024-02-08-directory-extension-attribute/`, click a **Copy** button and scroll to 90%; verify `code_copy` (confirm no code content appears in parameters), `article_scroll_75`, and `article_scroll_90` each fire once.
6. Confirm local previews (`http://127.0.0.1:4000/`) do NOT appear in DebugView (`window.__mimGaDisabled === true`).

## Local verification already performed

- Simulated production HTTPS host (`https://suryendub.github.io`): `gtag.js`
  loaded, exactly one `config` call, delegated events fired once each on home
  and article tests, `dataLayer` had no non-whitelisted keys and no raw search
  or code text.
- Localhost/loopback/`*.localhost`/`*.local`: full GA suppression
  (`window.__mimGaDisabled === true`, reason `local`).
- Do Not Track and Global Privacy Control injected via CDP: full GA
  suppression, reason `dnt` or `gpc`, no script/dataLayer/config/events;
  removing the override restored normal production loading.
