---
layout: page
title: Projects & Repositories
eyebrow: Open engineering artifacts
subtitle: Public GitHub repositories referenced directly in published engineering guides on IAM And Beyond, with architecture and contribution notes.
permalink: /projects/
share-description: "Open GitHub repositories by Suryendu Bhattacharyya covering Conditional Access Terraform, PowerShell connectors, inbound provisioning API automation, and custom claims providers."
---

Every repository listed below is linked directly from a published walkthrough on this site and was publicly reachable on GitHub at review time. Status labels reflect how each repository is described in its companion article. Architecture and key-file notes are taken from the public repository contents; no metrics or outcomes are claimed.

<div class="project-list">
  {% for project in site.data.projects %}
  <article class="project-entry" id="{{ project.id }}">
    <p class="entry-meta"><span class="entry-topic">{{ project.status }}</span></p>
    <h2 class="project-entry-title">
      <a href="{{ project.repository }}" data-track="github" data-placement="projects">{{ project.title }}</a>
    </h2>
    <p class="project-entry-summary">{{ project.summary }}</p>
    <dl class="project-facts">
      <div class="project-fact">
        <dt>Problem</dt>
        <dd>{{ project.problem }}</dd>
      </div>
      {% if project.architecture %}
      <div class="project-fact">
        <dt>How it works</dt>
        <dd>{{ project.architecture }}</dd>
      </div>
      {% endif %}
      {% if project.contribution %}
      <div class="project-fact">
        <dt>Engineering contribution</dt>
        <dd>{{ project.contribution }}</dd>
      </div>
      {% endif %}
      {% if project.artifacts and project.artifacts.size > 0 %}
      <div class="project-fact">
        <dt>Key files</dt>
        <dd>{% for artifact in project.artifacts %}<code>{{ artifact }}</code>{% unless forloop.last %}, {% endunless %}{% endfor %}</dd>
      </div>
      {% endif %}
    </dl>
    <ul class="tag-list list-inline" role="list">
      {% for tech in project.technologies %}
        <li class="list-inline-item"><span class="tag-chip tag-chip--static">{{ tech }}</span></li>
      {% endfor %}
    </ul>
    <p class="project-entry-links">
      <a class="text-link" href="{{ project.repository }}" data-track="github" data-placement="projects-cta">View repository on GitHub <span aria-hidden="true">&rarr;</span></a>
      <a class="text-link" href="{{ project.guide_url | relative_url }}">Read companion guide <span aria-hidden="true">&rarr;</span></a>
    </p>
  </article>
  {% endfor %}
</div>
