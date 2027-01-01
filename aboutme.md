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
    <p>I'm Suryendu Bhattacharyya, an Identity &amp; Access Management Engineer in Berlin. I've spent nine-plus years in the Microsoft identity stack, and these days I own Microsoft Entra ID for a 10,000-user tenant.</p>
    <p>I got here by way of helpdesk tickets, MIM attribute flows and a lot of PowerShell. I'm a long way from home, I write mostly to think, and I still lose an evening to a Conditional Access policy that should have worked the first time.</p>
    <p class="about-links">
      <a class="btn-site btn-site-outline" href="https://github.com/{{ site.social-network-links.github }}" data-track="github" data-placement="about">GitHub</a>
      <a class="btn-site btn-site-outline" href="https://www.linkedin.com/in/{{ site.social-network-links.linkedin }}/" data-track="linkedin" data-placement="about">LinkedIn</a>
      <a class="btn-site btn-site-outline" href="mailto:{{ site.social-network-links.email }}" data-track="contact" data-placement="about">Email</a>
    </p>
  </div>
</div>

## Why MIM And Beyond

Federate a single attribute and a thousand people get the wrong access. Rework one field mapping and payroll stops syncing. Nobody writes a blog post about it, because when it works, it's invisible — and when it doesn't, everyone knows your name.

Microsoft Identity Manager is the least glamorous layer in the stack and, in a lot of enterprises, still the one holding the identity picture together. I named this site after it because that's the work I actually do: the unglamorous middle, where HR data becomes an account, an account becomes access, and access becomes something an auditor will accept six months later.

The fixes that prevent an incident rarely get a thank-you. They're the ones I want to write down while I still remember why the obvious approach didn't work.

## Experience

<div class="about-experience">
  <article class="about-role">
    <div class="about-role-header">
      <div>
        <h3>Identity &amp; Access Management Engineer</h3>
        <p class="about-role-title">Enterprise identity, governance &amp; automation · 3 roles, one continuous track</p>
      </div>
      <p class="about-role-meta">2022 – Present · Berlin, Germany &amp; Hyderabad, India</p>
    </div>
    <ul>
      <li>Own Microsoft Entra ID for a 10,000-user tenant: user and group lifecycle, app access and role assignments, Conditional Access policies, passkeys, and passwordless MFA for high-risk roles.</li>
      <li>Architected and automated Entra Privileged Identity Management (PIM) governance: removed 85% of standing privileged access with just-in-time activation, multi-stage approval workflows, and automated PIM lifecycle reporting and audit trails via Microsoft Graph and PowerShell.</li>
      <li>Designed and deployed HR-driven SCIM provisioning for "Day 1" readiness, cutting average onboarding from 3–5 days to 45 minutes, alongside real-time offboarding workflows triggered by HR termination events.</li>
      <li>Built B2B guest lifecycle management with Azure Automation and Logic Apps integrated with Jira, reducing dormant guest accounts by 54% in the initial cleanup and cutting monthly administration from 80 to 5 hours.</li>
      <li>Kept hybrid identity running through Exchange and directory migrations by reworking Microsoft Identity Manager (MIM) attribute flows, delivering zero critical incidents and minimising user-impact issues.</li>
      <li>Built real-time identity monitoring and alerting with Azure Monitor and KQL, improving security-audit response speed by 70%, and automated Azure AD Security Benchmark baselines with Terraform to cut setup time by 80%.</li>
      <li>Deployed VM Applications across an Azure Arc-managed server fleet with Terraform, and implemented Windows hardening and endpoint security configurations with Microsoft Intune.</li>
    </ul>
    <p class="about-role-note">Employer names are intentionally omitted from this public page; the full history is on LinkedIn.</p>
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

## What I write about

I came into identity through the on-premises side of Microsoft: Active Directory, AD Connect, MIM, the mess of a hybrid environment where the cloud and the datacentre both believe they're the source of truth. When I moved into Entra ID, I could follow a guide to create a Conditional Access policy. What I actually wanted to know was how other people had organised things once there were dozens of applications, three HR systems and a change board to get past — and what they'd do differently the second time.

Those are the guides I try to write. If I recommend automating something through Microsoft Graph and PowerShell, I'll explain why I wouldn't use the portal, when a Logic App is the better home for it, and who has to maintain the thing in six months when the person who built it has moved on.

The same applies to the things that never make it into a runbook: HR-driven provisioning that has to be right on day one, guest accounts that quietly accumulate until someone asks a hard question about them, and access reviews that are hard to argue with because the evidence was generated rather than gathered.

- **Identity architecture:** cross-tenant synchronization, hybrid identity, and Microsoft Identity Manager.
- **Provisioning and lifecycle:** HR-driven provisioning, SCIM, directory extensions, custom claims providers, the inbound provisioning API, and PowerShell connectors.
- **Identity security:** Conditional Access, Privileged Identity Management, authentication context, and Zero Trust patterns.
- **Automation and testing:** Microsoft Graph, PowerShell, Terraform, Maester and Pester, and GitHub Actions.

## Selected guides and repositories

- Browse curated walkthroughs in [Engineering Guides]({{ '/guides/' | relative_url }}) or explore by domain in [Topics]({{ '/topics/' | relative_url }}).
- View selected public GitHub repositories referenced in published guides on the [Projects]({{ '/projects/' | relative_url }}) page.

*MIM And Beyond is my own site. I write here in a personal capacity, the views are mine, and nothing on it is published on behalf of an employer or client.*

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
