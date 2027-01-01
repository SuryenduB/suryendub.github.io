---
layout: page
title: About me
eyebrow: "Berlin, Germany · Author profile"
subtitle: "Identity & Access Management Engineer | Microsoft Entra ID | 9+ years in Microsoft identity, governance & automation"
share-description: "About Suryendu Bhattacharyya — Identity & Access Management Engineer in Berlin with 9+ years in Microsoft Entra ID, PIM, SCIM, MIM, and identity automation."
---

<div class="about-intro">
  <img class="about-portrait" src="{{ site.avatar | relative_url }}" alt="Portrait of {{ site.author }}" width="120" height="120">
  <div>
    <p>I am an Identity &amp; Access Management Engineer based in Berlin with 9+ years of experience in the Microsoft identity stack, currently owning Microsoft Entra ID for a 10,000-user tenant.</p>
    <p>I design and run identity governance end to end: Conditional Access and passwordless MFA, privileged access through PIM and just-in-time activation, identity lifecycle and HR-driven SCIM provisioning, and the Microsoft Graph and PowerShell automation that keeps it consistent and auditable. Alongside Microsoft 365 and security teams, I work on Microsoft Defender and KQL-based monitoring with an automation-first, documentation-heavy approach.</p>
    <p class="about-links">
      <a class="btn-site btn-site-outline" href="https://github.com/{{ site.social-network-links.github }}" data-track="github" data-placement="about">GitHub</a>
      <a class="btn-site btn-site-outline" href="https://www.linkedin.com/in/{{ site.social-network-links.linkedin }}/" data-track="linkedin" data-placement="about">LinkedIn</a>
      <a class="btn-site btn-site-outline" href="mailto:{{ site.social-network-links.email }}" data-track="contact" data-placement="about">Email</a>
    </p>
  </div>
</div>

## Experience

<div class="about-experience">
  <article class="about-role">
    <div class="about-role-header">
      <div>
        <h3>Swiss Krono Group</h3>
        <p class="about-role-title">Identity Management System Administrator</p>
      </div>
      <p class="about-role-meta">2024 – Present · Berlin, Germany</p>
    </div>
    <ul>
      <li>Own Microsoft Entra ID for a 10,000-user tenant: user and group lifecycle, app access and role assignments, Conditional Access policies, passkeys, and passwordless MFA for high-risk roles.</li>
      <li>Architected and automated Entra Privileged Identity Management (PIM) governance: removed 85% of standing privileged access with just-in-time activation, multi-stage approval workflows, and automated PIM lifecycle reporting and audit trails via Microsoft Graph and PowerShell.</li>
      <li>Designed and deployed HR-driven SCIM provisioning for "Day 1" readiness, cutting average onboarding from 3–5 days to 45 minutes, alongside real-time offboarding workflows triggered by HR termination events.</li>
      <li>Built B2B guest lifecycle management with Azure Automation and Logic Apps integrated with Jira, reducing dormant guest accounts by 54% in the initial cleanup and cutting monthly administration from 80 to 5 hours.</li>
      <li>Deployed VM Applications across an Azure Arc-managed server fleet with Terraform, and implemented Windows hardening and endpoint security configurations with Microsoft Intune.</li>
    </ul>
  </article>

  <article class="about-role">
    <div class="about-role-header">
      <div>
        <h3>HelloFresh</h3>
        <p class="about-role-title">IT Support Engineer (IAM)</p>
      </div>
      <p class="about-role-meta">2023 – 2024 · Berlin, Germany</p>
    </div>
    <ul>
      <li>Managed and reworked Microsoft Identity Manager (MIM) attribute flows to keep identity services running smoothly through migrations and minimize user-impact incidents.</li>
      <li>Built real-time identity monitoring and alerting with Azure Monitor and KQL, improving security-audit response speed by 70%.</li>
    </ul>
  </article>

  <article class="about-role">
    <div class="about-role-header">
      <div>
        <h3>Microsoft</h3>
        <p class="about-role-title">Cybersecurity Consultant</p>
      </div>
      <p class="about-role-meta">2022 – 2023 · Hyderabad, India</p>
    </div>
    <ul>
      <li>Automated Azure AD Security Benchmark deployments with Terraform, reducing setup time by 80% and standardizing secure baselines across tenants.</li>
      <li>Reworked MIM attribute flows to support an Exchange migration with zero critical incidents.</li>
    </ul>
  </article>
</div>

## Technical skills

<div class="about-skills-grid">
  <section class="about-skill-card" aria-labelledby="skill-identity">
    <h3 id="skill-identity">Identity &amp; governance</h3>
    <p>Microsoft Entra ID / Azure AD, Conditional Access, PIM / PAM and just-in-time access, MFA and passwordless (passkeys), RBAC, access lifecycle and entitlement workflows, access reporting and audit trails, B2B guest management, Active Directory, AD Connect, Microsoft Identity Manager (MIM), and SCIM provisioning.</p>
  </section>

  <section class="about-skill-card" aria-labelledby="skill-automation">
    <h3 id="skill-automation">Automation &amp; integration</h3>
    <p>PowerShell, Microsoft Graph API, Terraform, Azure Automation, Logic Apps, Azure CLI, GitHub Actions, and REST integrations.</p>
  </section>

  <section class="about-skill-card" aria-labelledby="skill-security">
    <h3 id="skill-security">Security &amp; monitoring</h3>
    <p>Microsoft Defender, Azure Monitor, KQL, security baselines, Windows hardening, and Microsoft Intune endpoint security.</p>
  </section>
</div>

## Education, recognition &amp; languages

- **B.Tech, Computer Science and Engineering** — Govt. College of Engineering and Textile Technology, Berhampore, India (2012–2016)
- **Recognition &amp; Training:** Microsoft Entra Community Champion (2023) · Administer Active Directory Domain Services (2024)
- **Languages:** English (fluent) · German (B1)

## Areas of focus on this site

I publish practical notes and reproducible walkthroughs covering the topics I work with:

- **Identity Architecture:** Cross-tenant synchronization, hybrid identity, and Microsoft Identity Manager (MIM).
- **Identity Provisioning:** HR-driven provisioning, SCIM, directory extension attributes, custom claims providers, inbound provisioning API, and PowerShell connectors.
- **Identity Security:** Conditional Access, Privileged Identity Management (PIM), authentication context, Zero Trust patterns, and cloud IAM.
- **Identity Automation:** Microsoft Graph, PowerShell, Terraform, Maester/Pester testing, and GitHub Actions.

## Selected guides and repositories

- Browse curated walkthroughs in [Engineering Guides]({{ '/guides/' | relative_url }}) or explore by domain in [Topics]({{ '/topics/' | relative_url }}).
- View selected public GitHub repositories referenced in published guides on the [Projects]({{ '/projects/' | relative_url }}) page.

## Technical Certifications

|Certificate|About|Badge|
|----------|----------|----------|
| AZ-500 | [Microsoft Azure Security Technologies](https://www.credly.com/badges/8155c309-5601-4025-bf2d-a9bcd7812f06/public_url) |![Microsoft Certified: Azure Security Engineer Associate badge](/assets/img/microsoft-certified-azure-security-engineer-associate.png)|
| AZ-700 | [Designing and Implementing Microsoft Azure Networking Solutions](https://www.credly.com/badges/e6be01c9-d496-4bd7-933a-30298925d1f3/public_url) |![Microsoft Certified: Azure Network Engineer Associate badge](/assets/img/microsoft-certified-azure-network-engineer-associate.png)|
| AZ-900 | [Microsoft Azure Fundamentals](https://www.credly.com/badges/cd8fd27c-123b-4d71-9a9d-eb35557ffa4a/public_url) |![Microsoft Certified: Azure Fundamentals badge](/assets/img/microsoft-certified-azure-fundamentals.png)|
| SC-100 | [Microsoft Cybersecurity Architect](https://www.credly.com/badges/9ba243ae-7f58-402d-ac76-2a91f4d25eb5/public_url) |![Microsoft Certified: Cybersecurity Architect Expert badge](/assets/img/microsoft-certified-cybersecurity-architect-expert.png)|
| SC-300 | [Microsoft Identity and Access Administrator](https://www.credly.com/badges/f6634505-ef63-4d42-a893-81fef31dbbe4/public_url) |![Microsoft Certified: Identity and Access Administrator Associate badge](/assets/img/microsoft-certified-identity-and-access-administrator-associate.png)|
| SC-200 | [Microsoft Security Operations Analyst](https://www.credly.com/badges/dc3aacf7-e885-47cd-8bb7-f79ea8788288/public_url) |![Microsoft Certified: Security Operations Analyst Associate badge](/assets/img/microsoft-certified-security-operations-analyst-associate.png)|
| SC-900 | [Microsoft Security, Compliance, and Identity Fundamentals](https://www.credly.com/badges/e5f11bc6-76af-4a9c-ae0e-9d31f39e6828/public_url) |![Microsoft Certified: Security, Compliance, and Identity Fundamentals badge](/assets/img/microsoft-certified-security-compliance-and-identity-fundamentals.png)|
| Terraform Associate (002) | [HashiCorp Certified: Terraform Associate (002)](https://www.credly.com/badges/10adc31c-cd4e-4291-b5d4-3a8f54a7838c) |![HashiCorp Certified: Terraform Associate (002) badge](/assets/img/hashicorp-certified-terraform-associate-002.png)|
