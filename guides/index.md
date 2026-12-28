---
layout: page
title: Engineering Guides
eyebrow: Curated library
subtitle: Practical architecture, implementation, and troubleshooting guides across Microsoft Entra ID, provisioning, identity governance, automation, and cloud IAM.
permalink: /guides/
share-description: "Curated library of Microsoft Entra ID, identity provisioning, governance, PowerShell, Terraform, and cloud IAM engineering guides."
---

Start with the curated guides below. The chronological archive, grouped by year, follows at the end of this page.

{% assign date_format = site.date_format | default: "%B %-d, %Y" %}
{% assign primary_post = site.posts | where: "url", site.data.featured.primary.url | first %}
{% assign excluded_urls = site.data.featured.excluded_from_curated | default: "" %}

{% if primary_post %}
## Featured guide

{% capture primary_minutes %}{% include read-time.html post=primary_post %}{% endcapture %}
{% assign primary_minutes = primary_minutes | strip %}
{% capture primary_cluster_id %}{% include post-cluster.html post=primary_post %}{% endcapture %}
{% assign primary_cluster_id = primary_cluster_id | strip %}
{% assign primary_cluster = site.data.topics.clusters | where: "id", primary_cluster_id | first %}
<article class="guide-feature">
  <p class="entry-meta">
    {% if primary_cluster %}<span class="entry-topic">{{ primary_cluster.short_title }}</span><span class="meta-sep" aria-hidden="true">&middot;</span>{% endif %}
    <time datetime="{{ primary_post.date | date_to_xmlschema }}">{{ primary_post.date | date: date_format }}</time>
    <span class="meta-sep" aria-hidden="true">&middot;</span>
    <span>{{ primary_minutes }} min read</span>
  </p>
  <h3 class="guide-feature-title">
    <a href="{{ primary_post.url | relative_url }}" data-track="featured-article" data-placement="guides-primary">{{ primary_post.title | strip_html }}</a>
  </h3>
  <p class="guide-feature-desc">{{ site.data.featured.primary.summary | default: primary_post.subtitle | strip_html | normalize_whitespace | escape }}</p>
  <a class="text-link" href="{{ primary_post.url | relative_url }}" data-track="featured-article" data-placement="guides-primary-cta">Read the guide <span aria-hidden="true">&rarr;</span></a>
</article>
{% endif %}

## Essential guides

<ul class="entry-list list-unstyled" role="list">
  {% for entry in site.data.featured.essential %}
    {% assign gpost = site.posts | where: "url", entry.url | first %}
    {% if gpost %}
      {% capture gmins %}{% include read-time.html post=gpost %}{% endcapture %}
      {% assign gmins = gmins | strip %}
      {% assign gcluster = site.data.topics.clusters | where: "id", entry.cluster | first %}
      {% capture gsummary %}{% include post-summary.html post=gpost %}{% endcapture %}
      {% assign gsummary = gsummary | strip %}
      <li class="entry-item">
        <p class="entry-meta">
          {% if gcluster %}<span class="entry-topic">{{ gcluster.short_title }}</span><span class="meta-sep" aria-hidden="true">&middot;</span>{% endif %}
          <time datetime="{{ gpost.date | date_to_xmlschema }}">{{ gpost.date | date: date_format }}</time>
          <span class="meta-sep" aria-hidden="true">&middot;</span>
          <span>{{ gmins }} min read</span>
        </p>
        <h3 class="entry-title">
          <a href="{{ gpost.url | relative_url }}" data-track="featured-article" data-placement="guides-essential">{{ entry.short_title | default: gpost.title | strip_html | escape }}</a>
        </h3>
        {% if entry.summary %}
        <p class="entry-desc">{{ entry.summary | strip_html | normalize_whitespace | escape }}</p>
        {% elsif gsummary != "" %}
        <p class="entry-desc">{{ gsummary }}</p>
        {% endif %}
      </li>
    {% endif %}
  {% endfor %}
</ul>

## Recommended deep dives

<ul class="entry-list entry-list--compact list-unstyled" role="list">
  {% for entry in site.data.featured.recommended %}
    {% assign rpost = site.posts | where: "url", entry.url | first %}
    {% if rpost %}
      {% capture rmins %}{% include read-time.html post=rpost %}{% endcapture %}
      {% assign rmins = rmins | strip %}
      {% assign rcluster = site.data.topics.clusters | where: "id", entry.cluster | first %}
      {% capture rsummary %}{% include post-summary.html post=rpost %}{% endcapture %}
      {% assign rsummary = rsummary | strip %}
      <li class="entry-item entry-item--compact">
        <p class="entry-meta">
          {% if rcluster %}<span class="entry-topic">{{ rcluster.short_title }}</span><span class="meta-sep" aria-hidden="true">&middot;</span>{% endif %}
          <time datetime="{{ rpost.date | date_to_xmlschema }}">{{ rpost.date | date: date_format }}</time>
          <span class="meta-sep" aria-hidden="true">&middot;</span>
          <span>{{ rmins }} min read</span>
        </p>
        <h3 class="entry-title entry-title--compact">
          <a href="{{ rpost.url | relative_url }}" data-track="featured-article" data-placement="guides-recommended">{{ rpost.title | strip_html }}</a>
        </h3>
        {% if rsummary != "" %}<p class="entry-desc">{{ rsummary }}</p>{% endif %}
      </li>
    {% endif %}
  {% endfor %}
</ul>

## Chronological archive

Browse [Topics]({{ '/topics/' | relative_url }}) for thematic clusters or the [Tag Index]({{ '/tags/' | relative_url }}) for the historical tag list.

{% assign archive_posts = "" | split: "," %}
{% for post in site.posts %}
  {% unless excluded_urls contains post.url %}
    {% assign archive_posts = archive_posts | push: post %}
  {% endunless %}
{% endfor %}
{% assign year_groups = archive_posts | group_by_exp: "post", "post.date | date: '%Y'" %}
{% for year in year_groups %}
<h3 class="archive-year" id="archive-{{ year.name }}">{{ year.name }}</h3>
<ul class="index-list index-list--compact list-unstyled" role="list">
  {% for post in year.items %}
    {% capture pmins %}{% include read-time.html post=post %}{% endcapture %}
    {% assign pmins = pmins | strip %}
    <li class="index-list-item index-list-item--compact">
      <a class="index-list-link" href="{{ post.url | relative_url }}">{{ post.title | strip_html }}</a>
      <span class="index-list-meta"><time datetime="{{ post.date | date_to_xmlschema }}">{{ post.date | date: date_format }}</time> &middot; {{ pmins }} min read</span>
    </li>
  {% endfor %}
</ul>
{% endfor %}
