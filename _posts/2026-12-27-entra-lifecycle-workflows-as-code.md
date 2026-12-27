---
layout: post
title: "Version-Controlling Microsoft Entra Lifecycle Workflows with Microsoft Graph, PowerShell, and GitHub Actions"
subtitle: "Declare joiner and leaver workflows in Git, preview them safely with Graph, and promote versions through CI/CD."
share-description: "A practical engineering pattern for managing Microsoft Entra ID Lifecycle Workflows as code: least-privilege Graph permissions, declarative JSON, Pester validation, preview runs, and GitHub Actions promotion."
difficulty: Intermediate
tags: [EntraID, ID Governance, Lifecycle Workflows, Microsoft Graph, PowerShell, Automation, GitHub Actions, Identity as Code]

---

Lifecycle Workflows in Microsoft Entra ID Governance automate the tasks around a user's joiner, mover, and leaver events — enabling an account, adding group and Teams memberships, requesting access packages, assigning or removing licenses, generating a Temporary Access Pass, and disabling or deleting an account. They complement provisioning rather than replacing it: HR-driven or API-driven provisioning creates the user and keeps attributes such as `employeeHireDate` and `employeeLeaveDateTime` current, while Lifecycle Workflows act on those attributes at the right moment.

That dependency on directory data is also why hand-clicking workflows in the admin center does not scale. A single mistyped scope rule can disable the wrong population of users, and a task changed in the portal leaves no reviewable diff. This article shows a code-first pattern using Microsoft Graph REST, PowerShell, Pester, and GitHub Actions that keeps workflow definitions reviewable, testable, and recoverable.

## Prerequisites and least privilege

Before writing any automation, confirm the tenant prerequisites:

- **Licensing:** Microsoft Entra ID Governance is required for every member user in scope (the Lifecycle Workflows API overview states this explicitly; Entra Suite also includes it).
- **Data quality:** Provisioning must populate the trigger attributes (`employeeHireDate`, `employeeLeaveDateTime`, `department`, and so on). A workflow with an empty trigger attribute silently has no subjects.
- **Roles:** For delegated Graph access, *Lifecycle Workflows Administrator* is the least privileged Entra role for creating and previewing workflows; *Global Reader* or *Lifecycle Workflows Administrator* is sufficient for reading processing results.
- **Application permissions:** Grant `LifecycleWorkflows-Workflow.ReadWrite.All` (least privilege for create and preview) instead of the broader `LifecycleWorkflows.ReadWrite.All`. For reporting, `LifecycleWorkflows-Reports.Read.All` is the least privileged application permission to read `userProcessingResults`. Use certificate-based authentication or workload identity federation rather than long-lived client secrets — the pattern in [Workload Identity Federation for GitHub Actions]({% post_url 2023-09-15-Workload-Identity-Federation-Github-Action %}) applies here unchanged.

All endpoints below are under the `microsoft.graph.identityGovernance` namespace on Microsoft Graph v1.0 and work in commercial, US Government, and 21Vianet clouds.

## Constraints that shape the design

Microsoft Graph imposes several rules that make "treat workflows like immutable versions" the right model:

| Constraint | Engineering consequence |
| --- | --- |
| Workflow and task limits: the Graph overview and "What are lifecycle workflows?" state **100 workflows per tenant** and **25 tasks per workflow**, while the [ID Governance licensing fundamentals](https://learn.microsoft.com/en-us/entra/id-governance/licensing-fundamentals) page still states **50 workflows**. Treat the lower figure as the conservative planning number until your tenant confirms otherwise. | Keep definitions modular and avoid per-department workflow sprawl; use attribute scope rules instead. |
| A task's category must match the workflow category; Graph v1.0 defines `joiner`, `leaver`, `mover`, and `extensibility` | Validate category compatibility in CI before calling Graph. The starter example below is deliberately limited to `joiner` and `leaver`. |
| `executionConditions` and `tasks` cannot be updated on an existing workflow | Create a new `workflowVersion` from the existing workflow rather than attempting a PATCH on task logic. |
| `isSchedulingEnabled` cannot be `true` while `isEnabled` is `false` | Start with `isEnabled: true, isSchedulingEnabled: false` and enable scheduling only after a successful preview. |
| Tenant-wide schedule runs scheduled workflows every 3 hours by default (configurable from 1 to 24 hours) | Trigger timing is not instantaneous; use on-demand or preview runs for urgent terminations. |

Those rules are documented in the [Lifecycle Workflows API overview](https://learn.microsoft.com/en-us/graph/api/resources/identitygovernance-lifecycleworkflows-overview) and the [create workflow reference](https://learn.microsoft.com/en-us/graph/api/identitygovernance-lifecycleworkflowscontainer-post-workflows). Copying a task definition ID from a blog post without checking its category or `taskDefinitionId` is a common source of 400 responses; discover the supported definitions from `taskDefinition` and `workflowTemplate` resources instead.

## Declare the workflow in Git

Store one JSON file per workflow under `workflows/`. The example below is a joiner workflow based on Microsoft's official create-workflow payload: it enables the account and sends a welcome email on `employeeHireDate` for users in a given country. Keep real user data out of the file — only scope rules and task definitions belong in source control.

```json
{
  "category": "joiner",
  "displayName": "AU - Onboard new hire employee",
  "description": "Enable the account and send a welcome email on the hire date for Australian employees.",
  "isEnabled": true,
  "isSchedulingEnabled": false,
  "executionConditions": {
    "@odata.type": "#microsoft.graph.identityGovernance.triggerAndScopeBasedConditions",
    "scope": {
      "@odata.type": "#microsoft.graph.identityGovernance.ruleBasedSubjectSet",
      "rule": "(country eq 'Australia')"
    },
    "trigger": {
      "@odata.type": "#microsoft.graph.identityGovernance.timeBasedAttributeTrigger",
      "timeBasedAttribute": "employeeHireDate",
      "offsetInDays": 0
    }
  },
  "tasks": [
    {
      "continueOnError": false,
      "description": "Enable user account in the directory",
      "displayName": "Enable User Account",
      "isEnabled": true,
      "taskDefinitionId": "6fc52c9d-398b-4305-9763-15f42c1676fc",
      "arguments": []
    },
    {
      "continueOnError": false,
      "description": "Send welcome email to new hire",
      "displayName": "Send Welcome Email",
      "isEnabled": true,
      "taskDefinitionId": "70b29d51-b59a-4773-9280-8841dfd3f2ea",
      "arguments": []
    }
  ]
}
```

Two deliberately conservative choices matter here: `isSchedulingEnabled` stays `false` until a preview has succeeded, and `continueOnError` is `false` so the second task never sends a welcome message for an account that failed to enable.

## Validate before touching the tenant

A small Pester suite turns tribal knowledge into a pull-request gate. At minimum, assert that every definition parses as JSON, has a supported category, carries valid `executionConditions`, has between 1 and 25 tasks, and uses only task definition IDs allowed for that category.

The example is a **Joiner/Leaver starter**: `$AllowedTasks` and the category assertion intentionally cover only `joiner` and `leaver`. Microsoft Graph v1.0 also defines `mover` (employee changes, group membership changes, job-profile changes) and `extensibility` categories; Mover templates include tasks such as sending a notification to a user's manager on a move. If you extend the model, discover task definitions from the `taskDefinition` and `workflowTemplate` endpoints, add `mover` and `extensibility` to `$AllowedTasks`, and send `Prefer: include-unknown-enum-members` on Graph reads so those evolvable enum members are returned rather than omitted.

```powershell
$AllowedTasks = @{
    joiner = @(
        '6fc52c9d-398b-4305-9763-15f42c1676fc' # Enable user account
        '70b29d51-b59a-4773-9280-8841dfd3f2ea' # Send welcome email
        '1b555e50-7f65-41d5-b514-5894a026d10d' # Generate TAP to manager
    )
    leaver = @(
        '1dfdfcc7-52fa-4c2e-bf3a-e3919cc12950' # Disable user account
        'b3a31406-2a15-4c9a-b25b-a658fa5f07fc' # Remove from all groups
        '8d18588d-9ad3-4c0f-99d0-ec215f0e3dff' # Delete user
    )
}

Describe 'Lifecycle workflow definitions' {
    BeforeAll {
        $Files = Get-ChildItem -Path 'workflows' -Filter '*.json'
        $Definitions = $Files | ForEach-Object { Get-Content $_.FullName -Raw | ConvertFrom-Json }
    }

    It 'has at least one definition' { $Definitions.Count | Should -BeGreaterThan 0 }

    It 'uses a supported category and valid trigger' {
        foreach ($def in $Definitions) {
            $def.category | Should -BeIn @('joiner', 'leaver')
            $def.executionConditions.trigger.timeBasedAttribute | Should -Not -BeNullOrEmpty
        }
    }

    It 'only includes tasks allowed for the workflow category' {
        foreach ($def in $Definitions) {
            $def.tasks.Count | Should -BeGreaterThan 0
            $def.tasks.Count | Should -BeLessOrEqual 25
            foreach ($task in $def.tasks) {
                $AllowedTasks[$def.category] | Should -Contain $task.taskDefinitionId
            }
        }
    }

    It 'does not enable scheduling before a successful preview' {
        foreach ($def in $Definitions) {
            $def.isSchedulingEnabled | Should -BeFalse
        }
    }
}
```

Refresh `$AllowedTasks` from the `taskDefinition` Graph endpoint whenever Microsoft adds new tasks; treat CI as a guard against typos and category mismatches, not as a static replacement for current documentation.

## Apply with idempotent Graph calls

The reconciliation script compares the desired `displayName` against the current tenant workflows, creates missing ones, and reports drift instead of blindly deleting or overwriting. Editing tasks or execution conditions on an existing workflow requires creating a new `workflowVersion`, so the script builds a normalized fingerprint of the intended configuration and fails loudly on any mismatch — a human reviews and promotes the version.

Two Graph behaviours matter for this script. First, the list-workflows endpoint returns only summary fields (`category`, `description`, `displayName`, `id`, `isEnabled`, `isSchedulingEnabled`, `version`) and supports `$expand` only for `createdBy` and `lastModifiedBy`; it does **not** return `executionConditions` or `tasks`. Second, `GET /workflows/{id}` returns the full workflow and expands the `tasks` relationship by default. The script therefore lists summaries to match `displayName`, then hydrates the matching workflow before fingerprinting it.

```powershell
param(
    [Parameter(Mandatory)] [string] $DefinitionsPath,
    [switch] $WhatIf
)

$Base = 'https://graph.microsoft.com/v1.0/identityGovernance/lifecycleWorkflows/workflows'
$Headers = @{ Prefer = 'include-unknown-enum-members' }
$Existing = (Invoke-MgGraphRequest -Method GET -Uri $Base -Headers $Headers).value
$ByName = @{}
foreach ($wf in $Existing) { $ByName[$wf.displayName] = $wf }

function Get-WorkflowFingerprint {
    param([Parameter(Mandatory)] $Workflow)

    # Fail clearly if a list summary (no executionConditions/tasks) is passed
    # instead of a hydrated GET /workflows/{id} resource.
    if (-not $Workflow.executionConditions -or -not $Workflow.tasks) {
        throw "Workflow '$($Workflow.displayName)' is not hydrated. Retrieve it with GET /workflows/{id} before fingerprinting."
    }

    $conditions = $Workflow.executionConditions
    $trigger = $conditions.trigger
    $scope = $conditions.scope

    # Desired JSON relies on array order; Graph returns executionSequence.
    # Prefer executionSequence when present, otherwise fall back to array order.
    $ordered = @($Workflow.tasks | ForEach-Object {
        [pscustomobject]@{
            Sequence = if ($null -ne $_.executionSequence) { [int]$_.executionSequence } else { 0 }
            Task     = $_
        }
    })
    if (-not ($ordered | Where-Object { $_.Sequence -gt 0 })) {
        for ($i = 0; $i -lt $ordered.Count; $i++) { $ordered[$i].Sequence = $i + 1 }
    }

    $tasks = @($ordered | Sort-Object Sequence | ForEach-Object {
        $t = $_.Task
        $arguments = @($t.arguments | Sort-Object name |
            ForEach-Object { "$($_.name)=$($_.value)" }) -join ','

        # Graph reports built-in tasks as multi-valued categories ("joiner,leaver")
        # while desired JSON omits category. Normalize to the workflow's category
        # when supported, otherwise keep the returned categories to surface drift.
        $category = if ($t.category) {
            $categories = @($t.category -split ',' | ForEach-Object { $_.Trim() })
            if ($categories -contains $Workflow.category) { $Workflow.category } else { $categories -join ',' }
        } else {
            $Workflow.category
        }

        [ordered]@{
            executionSequence = $_.Sequence
            taskDefinitionId  = $t.taskDefinitionId
            category          = $category
            displayName       = $t.displayName
            isEnabled         = [bool]$t.isEnabled
            continueOnError   = [bool]$t.continueOnError
            arguments         = $arguments
        } | ConvertTo-Json -Depth 6 -Compress
    }) -join '|'

    # isSchedulingEnabled is intentionally omitted: it is enabled in the tenant
    # after preview, not declared in Git.
    [ordered]@{
        category           = $Workflow.category
        description        = $Workflow.description
        isEnabled          = [bool]$Workflow.isEnabled
        triggerType        = ($trigger.'@odata.type' -split '\.')[-1]
        timeBasedAttribute = $trigger.timeBasedAttribute
        offsetInDays       = $trigger.offsetInDays
        scopeType          = ($scope.'@odata.type' -split '\.')[-1]
        scopeRule          = $scope.rule
        tasks              = $tasks
    } | ConvertTo-Json -Depth 8 -Compress
}

foreach ($file in Get-ChildItem -Path $DefinitionsPath -Filter '*.json') {
    $desired = Get-Content $file.FullName -Raw | ConvertFrom-Json

    if (-not $ByName.ContainsKey($desired.displayName)) {
        if ($WhatIf) {
            Write-Host "PLAN create: $($desired.displayName)"
            continue
        }
        $body = $desired | ConvertTo-Json -Depth 12
        $created = Invoke-MgGraphRequest -Method POST -Uri $Base -Body $body -ContentType 'application/json'
        Write-Host "CREATED $($desired.displayName) [$($created.id)] version $($created.version)"
        continue
    }

    $currentSummary = $ByName[$desired.displayName]
    $current = Invoke-MgGraphRequest -Method GET -Uri "$Base/$($currentSummary.id)" -Headers $Headers

    $desiredFingerprint = Get-WorkflowFingerprint $desired
    $currentFingerprint = Get-WorkflowFingerprint $current
    if ($desiredFingerprint -ne $currentFingerprint) {
        throw "Definition '$($desired.displayName)' differs from deployed version $($current.version). Publish a new workflowVersion after review."
    }
    Write-Host "OK $($desired.displayName) [$($current.id)] version $($current.version)"
}
```

This is a **narrow drift guard over the properties declared in Git**, not a full reconciliation engine: it intentionally ignores `isSchedulingEnabled` (promoted after preview) and server-managed fields, and it does not manage tenant-wide schedule settings or custom task extension definitions. Extend the fingerprint whenever you bring another workflow property under source control.

Authenticate with the least-privilege Graph application permission (`LifecycleWorkflows-Workflow.ReadWrite.All`) using certificate or federated credentials before invoking the script. For read-only pull-request validation, grant only `LifecycleWorkflows-Workflow.Read.All` and pass `-WhatIf`.

## Preview before you enable scheduling

`previewWorkflow` runs a workflow in preview mode for up to 10 selected directory objects without affecting production users. It returns `204 No Content`; results appear asynchronously in `userProcessingResults`, where `workflowExecutionType` distinguishes preview runs from scheduled or on-demand runs.

```powershell
$WorkflowId = '<workflow-id>'
$SubjectIds = @('<test-user-object-id-1>', '<test-user-object-id-2>')

$subjects = $SubjectIds | ForEach-Object {
    [ordered]@{ '@odata.type' = '#microsoft.graph.user'; id = $_ }
}
$body = @{ subjects = @($subjects) } | ConvertTo-Json -Depth 6

Invoke-MgGraphRequest -Method POST `
    -Uri "$Base/$WorkflowId/previewWorkflow" `
    -Body $body -ContentType 'application/json'

# After processing settles, inspect results (reports permission: LifecycleWorkflows-Reports.Read.All)
$results = Invoke-MgGraphRequest -Method GET `
    -Uri "$Base/$WorkflowId/userProcessingResults?`$select=id,processingStatus,failedTasksCount,totalTasksCount,workflowExecutionType,subject"
$results.value | Format-Table id, processingStatus, failedTasksCount, workflowExecutionType
```

Pick test accounts that actually satisfy the scope rule (for example, `country eq 'Australia'` and a populated `employeeHireDate`), and check the task-level results for each subject. Only after a clean preview should you enable `isSchedulingEnabled` and let the tenant-wide schedule pick up the workflow.

## Wire it into GitHub Actions

Separate validation from promotion: pull requests run Pester and a read-only `-WhatIf` plan; pushes to a protected branch require an environment approval before applying. The workflow YAML below sits inside a Jekyll raw block so Liquid does not evaluate GitHub Actions expressions.

{% raw %}

```yaml
name: Entra Lifecycle Workflows
on:
  pull_request:
  push:
    branches: [main]

permissions:
  id-token: write
  contents: read

jobs:
  validate:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-python@v5
        with:
          python-version: '3.13'
      - name: Validate workflow JSON
        run: python scripts/validate_workflows.py workflows/

  plan:
    needs: validate
    runs-on: ubuntu-latest
    environment: entra-nonprod
    steps:
      - uses: actions/checkout@v4
      - uses: azure/login@v2
        with:
          client-id: ${{ vars.AZURE_CLIENT_ID }}
          tenant-id: ${{ vars.AZURE_TENANT_ID }}
          subscription-id: ${{ vars.AZURE_SUBSCRIPTION_ID }}
      - name: Install Microsoft Graph PowerShell
        shell: pwsh
        run: |
          Install-Module Microsoft.Graph.Authentication `
            -Scope CurrentUser -Repository PSGallery -Force
      - name: Connect to Graph and plan
        shell: pwsh
        run: |
          $token = az account get-access-token `
            --resource-type ms-graph `
            --query accessToken -o tsv
          if ([string]::IsNullOrWhiteSpace($token)) {
            throw 'Could not obtain a Microsoft Graph access token.'
          }
          $secureToken = ConvertTo-SecureString $token -AsPlainText -Force
          Connect-MgGraph -AccessToken $secureToken -NoWelcome
          ./scripts/reconcile-workflows.ps1 -DefinitionsPath workflows/ -WhatIf

  apply:
    if: github.event_name == 'push'
    needs: [validate, plan]
    runs-on: ubuntu-latest
    environment: entra-prod
    steps:
      - uses: actions/checkout@v4
      - uses: azure/login@v2
        with:
          client-id: ${{ vars.AZURE_CLIENT_ID }}
          tenant-id: ${{ vars.AZURE_TENANT_ID }}
          subscription-id: ${{ vars.AZURE_SUBSCRIPTION_ID }}
      - name: Install Microsoft Graph PowerShell
        shell: pwsh
        run: |
          Install-Module Microsoft.Graph.Authentication `
            -Scope CurrentUser -Repository PSGallery -Force
      - name: Connect to Graph and reconcile
        shell: pwsh
        run: |
          $token = az account get-access-token `
            --resource-type ms-graph `
            --query accessToken -o tsv
          if ([string]::IsNullOrWhiteSpace($token)) {
            throw 'Could not obtain a Microsoft Graph access token.'
          }
          $secureToken = ConvertTo-SecureString $token -AsPlainText -Force
          Connect-MgGraph -AccessToken $secureToken -NoWelcome
          ./scripts/reconcile-workflows.ps1 -DefinitionsPath workflows/
```

{% endraw %}

`azure/login@v2` exchanges the GitHub OIDC token for an Azure CLI session backed by a federated credential on your app registration or service principal. The Azure CLI then obtains a Microsoft Graph token with `az account get-access-token --resource-type ms-graph`, and `Connect-MgGraph -AccessToken` uses that bearer token directly — no client secret is stored. Do **not** use `Connect-MgGraph -Identity` here: `-Identity` authenticates with a Managed Identity attached to an Azure service instance, not with a GitHub OIDC login.

The Graph permissions must be granted to the service principal itself and consented by a tenant administrator: `LifecycleWorkflows-Workflow.Read.All` is sufficient for the read-only `plan` job, and `LifecycleWorkflows-Workflow.ReadWrite.All` is required for `apply`. Scope the federated credentials to the specific repository, branch, and environment.

## Operational checklist and failure modes

When a workflow does not behave as expected, check these in order:

1. **No subjects in scope:** confirm the HR or API-driven provisioning flow is writing `employeeHireDate` / `employeeLeaveDateTime` and that the scope rule uses supported user properties. `executionScope` returns the users currently in scope.
2. **Task creation fails with a 400:** verify the task category matches the workflow category and that `taskDefinitionId` is current. Never hard-code IDs without checking `taskDefinition`.
3. **Workflow quarantined:** Lifecycle Workflows can quarantine a workflow after repeated failures. Resolve the root cause and call `clearQuarantine` before re-enabling.
4. **Schedule appears slow:** check the tenant-wide lifecycle management schedule (default 3 hours) and use `previewWorkflow` or on-demand activation for urgent tests.
5. **Changes to tasks or scope are blocked:** create a new `workflowVersion` instead of patching the deployed workflow's `tasks` or `executionConditions`.

For policy-as-code patterns using Terraform rather than Graph REST, see [CI / CD Deployment of Conditional Access Policies for a Zero Trust Framework]({% post_url 2023-11-09-ca-zero-trust-terraform %}); for validating provisioning rules with Pester and Maester, see [Using Maester and HRProvisioningTests to Unit Test Your HR-Driven Provisioning]({% post_url 2024-12-21-Using-Maester-and-HRProvisioningTests-UnitTest-HR-DrivenProvisioning %}). Both fit the same review-and-promote pipeline described above.

## References

- [Overview of Lifecycle Workflows APIs (Microsoft Graph v1.0)](https://learn.microsoft.com/en-us/graph/api/resources/identitygovernance-lifecycleworkflows-overview)
- [workflowBase resource type — category enum and `Prefer: include-unknown-enum-members`](https://learn.microsoft.com/en-us/graph/api/resources/identitygovernance-workflowbase)
- [Create workflow — permissions, request body, and examples](https://learn.microsoft.com/en-us/graph/api/identitygovernance-lifecycleworkflowscontainer-post-workflows)
- [List workflows — summary response and `$expand` limits](https://learn.microsoft.com/en-us/graph/api/identitygovernance-lifecycleworkflowscontainer-list-workflows)
- [Get workflow — `executionConditions` and default `tasks` expansion](https://learn.microsoft.com/en-us/graph/api/identitygovernance-workflow-get)
- [task resource type — `executionSequence` and `category`](https://learn.microsoft.com/en-us/graph/api/resources/identitygovernance-task)
- [workflow: previewWorkflow](https://learn.microsoft.com/en-us/graph/api/identitygovernance-workflow-previewworkflow)
- [List userProcessingResults](https://learn.microsoft.com/en-us/graph/api/identitygovernance-workflow-list-userprocessingresults)
- [What are lifecycle workflows? (100-workflow statement)](https://learn.microsoft.com/en-us/entra/id-governance/what-are-lifecycle-workflows)
- [Microsoft Entra ID Governance licensing fundamentals (50-workflow statement)](https://learn.microsoft.com/en-us/entra/id-governance/licensing-fundamentals)
- [Connect-MgGraph — `-AccessToken` and `-Identity` parameters](https://learn.microsoft.com/en-us/powershell/module/microsoft.graph.authentication/connect-mggraph)
- [az account get-access-token — `--resource-type ms-graph`](https://learn.microsoft.com/en-us/cli/azure/account#az-account-get-access-token)
- [Create a lifecycle workflow in the Microsoft Entra admin center](https://learn.microsoft.com/en-us/entra/id-governance/create-lifecycle-workflow)
