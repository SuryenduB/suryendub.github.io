---
layout: page
title: Engineering Guides
eyebrow: Curated Technical Library
subtitle: Practical architecture, implementation, and troubleshooting guides across Microsoft Entra ID, provisioning, identity governance, automation, and cloud IAM.
permalink: /guides/
share-description: "Curated library of Microsoft Entra ID, identity provisioning, governance, PowerShell, Terraform, and cloud IAM engineering guides."
---

{% assign date_format = site.date_format | default: "%B %-d, %Y" %}
{% assign primary_post = site.posts | where: "url", site.data.featured.primary.url | first %}
{% assign excluded_urls = site.data.featured.excluded_from_curated | default: "" %}

{% if primary_post %}
## Featured pillar guide

<article class="featured-guide-card featured-guide-card--compact">
  <div class="featured-guide-body">
    <p class="post-card-meta">
      <time datetime="{{ primary_post.date | date_to_xmlschema }}">{{ primary_post.date | date: date_format }}</time>
    </p>
    <h3 class="featured-guide-title">
      <a href="{{ primary_post.url | relative_url }}" data-track="featured-article" data-placement="guides-primary">{{ primary_post.title | strip_html }}</a>
    </h3>
    <p class="featured-guide-summary">{{ site.data.featured.primary.summary | default: primary_post.subtitle }}</p>
  </div>
</article>
{% endif %}

## Essential guides

<div class="guides-grid">
  {% for entry in site.data.featured.essential %}
    {% assign gpost = site.posts | where: "url", entry.url | first %}
    {% if gpost %}
      {% assign gwords = gpost.content | strip_html | number_of_words %}
      {% assign gmins = gwords | divided_by: 200 | plus: 1 %}
      {% assign gcluster = site.data.topics.clusters | where: "id", entry.cluster | first %}
      <article class="guide-card">
        <p class="guide-card-eyebrow">{% if gcluster %}{{ gcluster.short_title }}{% else %}Guide{% endif %}</p>
        <h3 class="guide-card-title">
          <a href="{{ gpost.url | relative_url }}" data-track="featured-article" data-placement="guides-essential">{{ entry.short_title | default: gpost.title }}</a>
        </h3>
        <p class="guide-card-desc">{{ entry.summary | default: gpost.subtitle }}</p>
        <p class="guide-card-meta">
          <time datetime="{{ gpost.date | date_to_xmlschema }}">{{ gpost.date | date: date_format }}</time>
          <span aria-hidden="true">&middot;</span>
          <span>{{ gmins }} min read</span>
        </p>
      </article>
    {% endif %}
  {% endfor %}
</div>

## Recommended deep dives

<ul class="index-list list-unstyled" role="list">
  {% for entry in site.data.featured.recommended %}
    {% assign rpost = site.posts | where: "url", entry.url | first %}
    {% if rpost %}
      {% assign rwords = rpost.content | strip_html | number_of_words %}
      {% assign rmins = rwords | divided_by: 200 | plus: 1 %}
      <li class="index-list-item">
        <a class="index-list-link" href="{{ rpost.url | relative_url }}" data-track="featured-article" data-placement="guides-recommended">{{ rpost.title | strip_html }}</a>
        <span class="index-list-meta"><time datetime="{{ rpost.date | date_to_xmlschema }}">{{ rpost.date | date: date_format }}</time> &middot; {{ rmins }} min read</span>
        {% if rpost.subtitle %}<p class="index-list-desc">{{ rpost.subtitle | strip_html }}</p>{% endif %}
      </li>
    {% endif %}
  {% endfor %}
</ul>

## Complete chronological archive

Looking for a specific topic cluster? Browse [Topics]({{ '/topics/' | relative_url }}) or the [Tag Index]({{ '/tags/' | relative_url }}).

<ul class="index-list list-unstyled" role="list">
  {% for post in site.posts %}
    {% unless excluded_urls contains post.url %}
      {% assign pwords = post.content | strip_html | number_of_words %}
      {% assign pmins = pwords | divided_by: 200 | plus: 1 %}
      <li class="index-list-item index-list-item--compact">
        <a class="index-list-link" href="{{ post.url | relative_url }}">{{ post.title | strip_html }}</a>
        <span class="index-list-meta"><time datetime="{{ post.date | date_to_xmlschema }}">{{ post.date | date: date_format }}</time> &middot; {{ pmins }} min read</span>
      </li>
    {% endunless %}
  {% endfor %}
</ul>
