---
layout: page
title: Projects & Repositories
eyebrow: Open Engineering Artifacts
subtitle: Public GitHub repositories referenced directly in published engineering guides on MIM And Beyond, with architecture and contribution notes.
permalink: /projects/
share-description: "Open GitHub repositories by Suryendu Bhattacharyya covering Conditional Access Terraform, PowerShell connectors, inbound provisioning API automation, and custom claims providers."
---

Every repository listed below is linked directly from a published walkthrough on this site and was publicly reachable on GitHub at review time. Status labels reflect how each repository is described in its companion article. Architecture and key-file notes are taken from the public repository contents; no metrics or outcomes are claimed.

<div class="projects-grid">
  {% for project in site.data.projects %}
  <article class="project-card" id="{{ project.id }}">
    <div class="project-card-head">
      <span class="project-status">{{ project.status }}</span>
      <h2 class="project-card-title">
        <a href="{{ project.repository }}" data-track="github" data-placement="projects">{{ project.title }}</a>
      </h2>
    </div>
    <p class="project-card-problem"><strong>Problem:</strong> {{ project.problem }}</p>
    <p class="project-card-summary">{{ project.summary }}</p>
    {% if project.architecture %}
    <p class="project-card-detail"><strong>How it works:</strong> {{ project.architecture }}</p>
    {% endif %}
    {% if project.contribution %}
    <p class="project-card-detail"><strong>Engineering contribution:</strong> {{ project.contribution }}</p>
    {% endif %}
    {% if project.artifacts and project.artifacts.size > 0 %}
    <p class="project-card-artifacts"><strong>Key files:</strong> {% for artifact in project.artifacts %}<code>{{ artifact }}</code>{% unless forloop.last %}, {% endunless %}{% endfor %}</p>
    {% endif %}
    <ul class="tag-list list-inline" role="list">
      {% for tech in project.technologies %}
        <li class="list-inline-item"><span class="tag-chip tag-chip--static">{{ tech }}</span></li>
      {% endfor %}
    </ul>
    <div class="project-card-links">
      <a class="btn-site btn-site-accent" href="{{ project.repository }}" data-track="github" data-placement="projects-cta"><i class="fab fa-github" aria-hidden="true"></i> View repository</a>
      <a class="section-link" href="{{ project.guide_url | relative_url }}">Read companion guide <span aria-hidden="true">&rarr;</span></a>
    </div>
  </article>
  {% endfor %}
</div>
