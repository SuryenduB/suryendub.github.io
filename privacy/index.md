---
layout: page
title: Privacy & Analytics Notice
eyebrow: Transparency
subtitle: Summary of hosting, analytics, advertising, and third-party services configured on MIM And Beyond.
permalink: /privacy/
share-description: "Privacy and analytics notice describing GitHub Pages hosting, Google Analytics 4, AdSense, optional CommentBox comments, and CDN assets used on MIM And Beyond."
---

This page describes the services configured in this site's source repository. It is provided for transparency and does not constitute legal advice.

## Hosting

MIM And Beyond is a static site hosted on **GitHub Pages** (`suryendub.github.io`). Standard HTTP request logging and delivery are handled by GitHub according to the [GitHub Privacy Statement](https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement).

## Analytics (Google Analytics 4)

The production site loads Google Analytics 4 (`G-WTK44QM5H0`) to measure aggregate readership and navigation behavior.

- Analytics is disabled on local development hosts (`localhost`, `127.0.0.1`, `[::1]`, `*.localhost`, `*.local`, and `file:` origins).
- Analytics is also skipped entirely when the browser sends `Do Not Track` (`navigator.doNotTrack === "1"`) or `Global Privacy Control` (`navigator.globalPrivacyControl === true`).
- Custom events record high-level interaction metadata only (such as article path, scroll thresholds `75%` and `90%`, code block language on copy, and search result count). They do **not** record clipboard text, code contents, raw search query strings, names, or email addresses.

## Advertising (Google AdSense)

Non-404 pages include Google AdSense (`ca-pub-6776130696938350`) to display responsive ad units. The 404 page does not load advertising scripts.

## Comments (CommentBox)

Selected posts that explicitly opt in (`comments: true`) load [CommentBox](https://commentbox.io/). Comments are disabled by default across the site.

## External stylesheets, fonts, and search

- Layouts load Bootstrap CSS/JS, jQuery slim, Popper.js, Font Awesome icons, and Google Fonts (`Lora` and `Open Sans`) from public CDNs.
- Site search runs completely in the browser using a local copy of Simple Jekyll Search and a static JSON index (`assets/data/searchcorpus.json`). Search queries stay in your browser.

## Contact

If you have questions about this notice or published content, reach out via [email](mailto:{{ site.social-network-links.email }}), [GitHub](https://github.com/{{ site.social-network-links.github }}), or [LinkedIn](https://www.linkedin.com/in/{{ site.social-network-links.linkedin }}/).
