---
layout: page
title: Topics
eyebrow: Knowledge Base Clusters
subtitle: Explore MIM And Beyond across four identity engineering pillars and six content clusters.
permalink: /topics/
share-description: "Browse Microsoft Entra ID, identity provisioning, governance, Privileged Identity Management, Identity as Code, hybrid MIM, and cloud IAM articles by topic."
---

{% assign date_format = site.date_format | default: "%B %-d, %Y" %}
{% assign excluded_urls = site.data.featured.excluded_from_curated | default: "" %}

<div class="pillar-strip" aria-label="Engineering pillars">
  {% for pillar in site.data.topics.pillars %}
  <div class="pillar-item">
    <span class="pillar-num">{{ pillar.number }}</span>
    <strong class="pillar-title">{{ pillar.title }}</strong>
    <p class="pillar-summary">{{ pillar.summary }}</p>
  </div>
  {% endfor %}
</div>

<nav class="topic-jump-nav" aria-label="Jump to topic cluster">
  {% for cluster in site.data.topics.clusters %}
    <a class="tag-chip topic-jump-chip" href="#{{ cluster.id }}" data-track="topic" data-topic-id="{{ cluster.id }}" data-placement="topics-nav">{{ cluster.short_title }}</a>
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
  <div class="topic-cluster-head">
    <span class="domain-card-icon" aria-hidden="true"><i class="{{ cluster.icon }}"></i></span>
    <div>
      <h2 id="heading-{{ cluster.id }}" class="linked-section">{{ cluster.title }} <span class="topic-count">({{ matched_posts.size }})</span></h2>
      <p class="topic-cluster-desc">{{ cluster.description }}</p>
    </div>
  </div>

  {% if matched_posts.size > 0 %}
  <ul class="index-list list-unstyled" role="list">
    {% for post in matched_posts %}
      {% assign pwords = post.content | strip_html | number_of_words %}
      {% assign pmins = pwords | divided_by: 200 | plus: 1 %}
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

<p class="topic-footer-note">Looking for raw historical tags? Visit the preserved <a href="{{ '/tags/' | relative_url }}">Tag Index</a>.</p>
