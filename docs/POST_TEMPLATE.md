---
layout: post
title: "Post title"
subtitle: "One sentence that explains what the post covers"
share-description: "One or two sentences for search results and social previews."
# Image fields are optional. Every path must start with /assets/ and point to a
# file that exists in this repository. Use lowercase names with hyphens when you
# add new files; legacy files with spaces need %20 in the URL.
# cover-img: "/assets/img/my-cover.png"
# cover-alt: "Short description of the cover image when it carries information."
# thumbnail-img: "/assets/img/my-thumbnail.png"
# share-img: "/assets/img/my-share.png"
tags: [EntraID, Identity]
readtime: true
last-updated: 2026-01-15
---

Write a short opening paragraph here. Do not repeat the title as an H1 heading;
the post layout renders the title as the page H1. Start with a paragraph or an
`##` heading.

## First section

Write the post body here. Put images in `assets/img/` and refer to them with a
leading slash, for example `/assets/img/example.png`. Give each content image
a short, descriptive alt text.

## Second section

Use fenced code blocks with a language name:

```powershell
Get-MgUser -Top 5
```

{% raw %}
If a code sample contains Liquid-style double braces (`{{ ... }}`) or tag
delimiters (`{% ... %}`), wrap that sample in the Liquid `raw` and `endraw`
tags so Jekyll does not try to render it. See `docs/AUTHORING.md`.

Link to another post with its date and filename:

```liquid
[Previous post]({% post_url 2024-03-01-Powershell-Connector-for-EntraID %})
```
{% endraw %}
