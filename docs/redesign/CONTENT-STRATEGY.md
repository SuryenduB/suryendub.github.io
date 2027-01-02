# Content Strategy and Taxonomy

## Positioning

- **Publication name (preserved):** IAM And Beyond
- **Descriptive subtitle:** Microsoft Identity Engineering, Governance & Automation
- **Core promise:** Practical architecture, implementation, and troubleshooting guides for enterprise identity engineers.

## Four engineering pillars and six content clusters

Implemented non-destructively in `_data/topics.yml` so all 50 historical posts and `/tags/#...` anchors remain untouched. The tag strings below match `_data/topics.yml` exactly (case-insensitive matching at build time). Of the 50 posts, 45 match at least one cluster and 5 (two legacy samples and three off-topic notes) intentionally match none.

| Cluster ID | Pillar | Cluster title | Focus | Primary matching tags (case-insensitive) |
| --- | --- | --- | --- | --- |
| `cross-tenant-identity` | 01 · Identity Architecture | Cross-Tenant & External Identity | Cross-tenant synchronization, B2B collaboration, multi-tenant orgs, external-to-internal conversion | `cross-tenant synchronization`, `multi-tenant organization`, `b2b`, `collaboration`, `external identities`, `azure ad b2b collaboration` |
| `provisioning-attributes` | 02 · Identity Provisioning | Provisioning, Attributes & Claims | HR-driven provisioning, SCIM, directory extensions, custom claims, inbound API, PowerShell connector, Maester | `provisioning`, `scim`, `scimprovisioning`, `scim provisioning`, `directory extension attributes`, `custom claims provider`, `custom claims`, `inbound provisioning`, `inbound provisioning api`, `bulkapi`, `hr`, `pester`, `powershell connector`, `powershell ma`, `ecma` |
| `privileged-access` | 03 · Identity Security | Privileged Access & Conditional Access | PIM, JIT admin access, authentication context, Conditional Access, MFA, Zero Trust, LAPS | `pim`, `privileged identity management`, `privilegedidentitymanagement`, `jit`, `conditionalaccess`, `conditionaccess`, `ca policy`, `mfa`, `zerotrust`, `laps` |
| `identity-as-code` | 04 · Identity Automation | Identity as Code & CI/CD | Terraform, GitHub Actions, workload identity federation, automated deployments, Microsoft Graph | `terraform`, `iac`, `infrastructure as code`, `devops`, `automation`, `microsoftgraph`, `microsoft graph`, `graphapi`, `graph` |
| `hybrid-identity` | 01 · Identity Architecture | Hybrid Identity & MIM | Microsoft Identity Manager, FIM, SailPoint IIQ containerization, alternate login ID, on-premises app provisioning | `mim`, `fim`, `microsoft identity manager`, `hybridenvironment`, `onpremisesapplications`, `iiq`, `sailpoint`, `docker`, `containerization` |
| `cloud-iam` | 03 · Identity Security | Cloud IAM & Architecture | AWS IAM, VPC networking, Azure Landing Zone, ABAC, Defender for Cloud, OAuth/SSO | `aws`, `rbac`, `storage`, `azure security`, `microsoft defender for cloud`, `architecture`, `oauth`, `sso`, `saml`, `oidc`, `api`, `permissions`, `networking`, `serverless` |

## Featured and essential engineering guides (`_data/featured.yml`)

Every URL below is verified against `_posts/` and `docs/redesign/url-inventory-baseline.txt`.

- **Primary featured pillar:**
  - `/2023-02-09-cross-sync/` — *Cross-Tenant Synchronization | A New Collaboration Experience in Azure Active Directory* (strongest recurring article in the owner-supplied baseline reports: 348 reported views across four 28-day periods; no traffic numbers displayed publicly).
- **Essential engineering guides (6 cards):**
  1. `/2024-02-08-directory-extension-attribute/` — Directory Extension Attributes, Custom Claims, SCIM & Dynamic Groups
  2. `/2024-03-05-Azure-SPring-Clean-Custom-Claim-Provider/` — External Custom Claims Provider (Azure Spring Clean 2024 edition)
  3. `/2024-12-21-Using-Maester-and-HRProvisioningTests-UnitTest-HR-DrivenProvisioning/` — HR-Driven Provisioning Testing with Maester & Pester
  4. `/2023-11-09-ca-zero-trust-terraform/` — Conditional Access as Code with Terraform & CI/CD
  5. `/2023-11-25-github-action-for-inbound-api-provisioning/` — Custom GitHub Actions for Inbound Provisioning API
  6. `/2024-02-26-SignInEveryTimeRoleActivation/` — PIM Role Activation with Authentication Context
- **Secondary recommended guides (linked on `/guides/` and related sections):**
  - `/2023-02-14-Require-Step-Up-Authentication-for-Privilege-Access-with-Azure-AD-Authentication-Context/`
  - `/2024-03-01-Powershell-Connector-for-EntraID/`
  - `/2024-01-30-terraform-azuread-application/`
  - `/2023-09-15-Workload-Identity-Federation-Github-Action/`
  - `/2023-09-30-API-Authentication-with-OAuth-using-Entra-ID/`
  - `/2024-01-18-Graph-Change-Notifications/`
  - `/2024-12-21-extCollaboration/`

## Content preservation rules

- All 50 existing posts stay intact with unchanged permalinks and publication dates.
- Historical terminology (`Azure Active Directory`, `Azure AD`) is retained inside original posts for accuracy. Where helpful, a subtle non-intrusive context line notes that Azure Active Directory is now Microsoft Entra ID on legacy-tagged posts.
- The two original Beautiful Jekyll sample posts (`/2020-02-27-flake-it-till-you-make-it/` and `/2020-02-28-sample-markdown/`) are preserved for URL safety and excluded from curated sections.
- Duplicate Custom Claims Provider posts (`/2024-01-05-Custom-Claims-Provider/` and `/2024-03-05-Azure-SPring-Clean-Custom-Claim-Provider/`) are both preserved; the March 2024 Azure Spring Clean edition is featured.
