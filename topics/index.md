---
layout: page
title: Topics
eyebrow: Content clusters
subtitle: Explore MIM And Beyond across four identity engineering pillars and six content clusters.
permalink: /topics/
share-description: "Browse Microsoft Entra ID, identity provisioning, governance, Privileged Identity Management, Identity as Code, hybrid MIM, and cloud IAM articles by topic."
---

{% assign date_format = site.date_format | default: "%B %-d, %Y" %}
{% assign excluded_urls = site.data.featured.excluded_from_curated | default: "" %}

<ul class="pillar-strip" role="list" aria-label="Engineering pillars">
  {% for pillar in site.data.topics.pillars %}
  <li class="pillar-item">
    <span class="pillar-num">{{ pillar.number }}</span>
    <span class="pillar-title">{{ pillar.title }}</span>
    <p class="pillar-summary">{{ pillar.summary }}</p>
  </li>
  {% endfor %}
</ul>

<nav class="topic-jump-nav" aria-label="Jump to topic cluster">
  {% for cluster in site.data.topics.clusters %}
    <a class="topic-jump-link" href="#{{ cluster.id }}" data-track="topic" data-topic-id="{{ cluster.id }}" data-placement="topics-nav">{{ cluster.short_title }}</a>
  {% endfor %}
</nav>

{% for cluster in site.data.topics.clusters %}
  {% assign matched_posts = "" | split: "," %}
  {% for post in site.posts %}
    {% unless excluded_urls contains post.url %}
      {% assign norm_tags = "|" %}
      {% for t in post.tags %}
        {% assign t_lc = t | downcase | strip %}
        {% assign norm_tags = norm_tags | append: t_lc | append: "|" %}
      {% endfor %}
      {% assign is_match = false %}
      {% for ct in cluster.tags %}
        {% assign needle = ct | downcase | strip | prepend: "|" | append: "|" %}
        {% if norm_tags contains needle %}
          {% assign is_match = true %}
          {% break %}
        {% endif %}
      {% endfor %}
      {% if is_match %}
        {% assign matched_posts = matched_posts | push: post %}
      {% endif %}
    {% endunless %}
  {% endfor %}

<section id="{{ cluster.id }}" class="topic-cluster-section" aria-labelledby="heading-{{ cluster.id }}">
  <h2 id="heading-{{ cluster.id }}" class="topic-cluster-title">{{ cluster.title }} <span class="topic-count">({{ matched_posts.size }})</span></h2>
  <p class="topic-cluster-desc">{{ cluster.description }}</p>

  {% if matched_posts.size > 0 %}
  <ul class="index-list list-unstyled" role="list">
    {% for post in matched_posts %}
      {% capture pmins %}{% include read-time.html post=post %}{% endcapture %}
      {% assign pmins = pmins | strip %}
      <li class="index-list-item">
        <a class="index-list-link" href="{{ post.url | relative_url }}">{{ post.title | strip_html }}</a>
        <span class="index-list-meta"><time datetime="{{ post.date | date_to_xmlschema }}">{{ post.date | date: date_format }}</time> &middot; {{ pmins }} min read</span>
        {% if post.subtitle %}<p class="index-list-desc">{{ post.subtitle | strip_html }}</p>{% endif %}
      </li>
    {% endfor %}
  </ul>
  {% else %}
  <p>No published articles in this cluster yet.</p>
  {% endif %}
</section>
{% endfor %}

<p class="topic-footer-note">Looking for the original historical tags? Visit the preserved <a href="{{ '/tags/' | relative_url }}">Tag Index</a>.</p>
