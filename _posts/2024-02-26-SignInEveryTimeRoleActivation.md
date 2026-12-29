---
layout: post
title: Require Sign-in Every time a user activates role membership in Entra ID
subtitle:  Authentication Context Sign-in EveryTime
cover-img: /assets/img/RoleActivationLogo.png.jpg
thumbnail-img: /assets/img/RoleActivationLogo.png.jpg
share-img: /assets/img/RoleActivationLogo.png.jpg
tags: [ IAM, IGA , PIM, ENTRA, ENTRAID]
last_reviewed: 2026-12-29
readtime: true

---

<div class="box-note" role="note">
<strong>Review note (December 29, 2026):</strong> Verified prerequisites, emergency-access guidance, pilot scope, validation, rollback, and escalation steps for Microsoft Entra Privileged Identity Management (PIM) with Conditional Access authentication context. This is a privileged-access change; follow your organization's change-management process and do <strong>not</strong> execute directly on Global Administrator without testing first.
</div>

One of the most common Privileged Identity Management (PIM) requirements is the ability to require sign-in every time a user activates a role membership and depending on the role permissions have a different level of secure authentication methods, like phishing-resistant security keys, passkeys or biometrics. In this article, we will show how you can configure Entra ID PIM to require sign-in every time a user activates a role membership.

## Audience and Safety Boundaries

- **Intended audience:** Entra ID / IAM Administrators and Identity Governance Engineers with change-management approval.
- **Not intended for:** Service Desk L1 / general helpdesk staff. If a user cannot activate an eligible role, collect the correlation ID and timestamp from Entra ID Sign-in logs and escalate to IAM / Privileged Access On-Call rather than weakening the Conditional Access policy.

## Prerequisites

- **Licensing:** Microsoft Entra ID P2 (or Microsoft Entra ID Governance) for PIM role settings; Conditional Access requires Microsoft Entra ID P1 (included in P2).
- **Administrator roles:** **Privileged Role Administrator** (or Global Administrator) to edit PIM role settings, and **Conditional Access Administrator** (or Security Administrator) to create Authentication Contexts and Conditional Access policies.
- **Eligible role assignments:** At least one test account with an eligible assignment to a low-blast-radius role (such as **Application Administrator**) before targeting Tier 0 roles.
- **Registered authentication methods:** Confirm pilot users already have compliant MFA or phishing-resistant methods registered so enforcement does not block legitimate activations.
- **Emergency-access (break-glass) exclusion:** Ensure cloud-only emergency-access accounts are explicitly excluded from the Conditional Access policy and monitored via sign-in alerts. Never apply interactive re-authentication constraints to your break-glass accounts.

## Pilot Scope

Before applying this control to all privileged roles:

1. Start with a single non-production test account and a single non-Global-Admin eligible role (for example, **Application Administrator**).
2. Create the Conditional Access policy in **Report-only** mode first, or scope it strictly to a pilot security group.
3. Validate interactive sign-in prompts across desktop browser sessions and mobile Authenticator flows before expanding to Tier 0 roles.

## Concepts

![PIM Role Activation](/assets/img/RoleActivation.png)


## Add a new Authentication Context

First, we need to add a new authentication context that denotes the action of activating the role membership. We can also use an existing authentication context if we want to require it every time the user signs in for other sensitive actions like Conditional Access Policy modification or role assignment, that may need additional security.

1. Log in to the [Microsoft Entra admin center](https://entra.microsoft.com).
1. Navigate to the **Protection** > **Conditional Access** > **[Authentication Context](https://entra.microsoft.com/#view/Microsoft_AAD_ConditionalAccess/ConditionalAccessBlade/~/AuthenticationContext/fromNav/)** page.
1. On the Authentication Context page, click + New Authentication Context.
1. On the Add authentication context wizard, fill out the following information:
    * Name: Tier 0 Role Activation (Sign-in Everytime)
    * Description: Privilege Role Activation Requires Sign-In Every Time
    * Publish to apps: Checked - [x]

![Add Authentication Context](/assets/img/RoleActivation2.png)

## Configure the Privileged Identity Management settings for Entra ID Roles

1. Log in to the [Microsoft Entra admin center](https://entra.microsoft.com).
1. Navigate to the **Identity governance** > **[Privileged Identity Management](https://aka.ms/ad/pim)** page.
1. Select **Microsoft Entra Roles** under the Manage.
1. For this example Open Application Administrator role. settings.
1. On the Application Administrator page, choose **Role Settings**.
1. On the Role settings  – Application Administrator page, choose Edit.
1. On the Edit role setting – Application Administrator page, enable the On activation, require **Microsoft Entra ID Conditional Access authentication context** setting, and choose the **Tier 0 Role Activation (Sign-in Everytime)** authentication context created in the previous step.
1. Click Update.

![Role Settings](/assets/img/RoleActivation3.png)

## Create the Conditional Access Policy for Role Activation

1. Log in to the [Microsoft Entra admin center](https://entra.microsoft.com).
1. Navigate to the **Protection** > **Conditional Access** > **[Policies](https://entra.microsoft.com/#view/Microsoft_AAD_ConditionalAccess/ConditionalAccessBlade/~/Policies/fromNav/)** page.
1. Click the “+ New Policy” button to create a new policy.
1. Give your policy a name
    a. Name: Tier 0 Role Activation
1. Select **Users**

    a. You can select all users, specific users, or groups or exclude specific users or groups. For this example, we will select the member of our application administrator role.
    ![Select Users](/assets/img/RoleActivation4.png)


1. Select **Target resources**

    a. Set the `Select what this policy applies to` Authentication context.

    b. Select **Tier 0 Role Activation (Sign-in Everytime)** authentication context.
    ![Select Target Resources](/assets/img/RoleActivation5.png)

1. Select Session.

    a. Select Sign-in frequency.

    b. Select **Every time**.
    ![Select Session](/assets/img/RoleActivation6.png)

1. Set the policy status to On
Click “Create” to save your policy.



## End User Experience

When an admin activates the role membership for the role with the authentication context `Tier 0 Role Activation (Sign-in Everytime)` they are prompted to sign in again to complete the activation.

<center>
<video preload="metadata" poster="/assets/img/posters/role-activation-signin.jpg" width="320" height="240" controls>
  <source src="/assets/img/RoleActivation8%20(1).mp4" type="video/mp4">
</video>
</center>

## Validation

After enabling the policy for the pilot group:

1. Open a fresh private/incognito browser session and sign in as the pilot eligible user.
2. Navigate to **Microsoft Entra admin center > Identity governance > Privileged Identity Management > My roles** and activate the eligible role.
3. Confirm an interactive re-authentication prompt is presented before activation succeeds.
4. Open **Monitoring & health > Sign-in logs** (filter by the pilot user) and verify:
   - The **Conditional Access** tab shows the policy status as **Success** (or **Report-only: Success** during testing).
   - The **Authentication Details** tab shows a fresh authentication performed at activation time.
5. Open **PIM > Audit history** and confirm the role activation event matches the sign-in timestamp.

## Rollback

If legitimate administrators are blocked from activating eligible roles:

1. **Immediate mitigation:** In **Protection > Conditional Access > Policies**, select the `Tier 0 Role Activation` policy and set **Enable policy** to **Off** (or move it back to **Report-only**), then save.
2. **Role setting rollback (if needed):** In **Privileged Identity Management > Microsoft Entra roles > Roles > [Role] > Settings > Edit**, change **On activation, require Microsoft Entra ID Conditional Access authentication context** back to disabled/unselected and click **Update**.
3. Verify affected pilot users can activate the role again, then review **Sign-in logs** before re-enabling.

## Escalation

Escalate to the **Privileged Role Administrator / IAM On-Call** team if:

- A user hits repeated block errors (for example `AADSTS53003` or `AADSTS50076`) even after registering a compliant authentication method.
- The Conditional Access policy fails to evaluate in **Report-only** logs.
- Emergency-access (break-glass) credentials are required to restore administrative access.

## Summary

There is always some trade-offs between security and user experience. I feel re-authentication for activating high-privilege admin roles is a must-have. 

If the phishing phishing-resistant method can not be enforced due to the unavailability of physical security keys (passkey, 🗝️ 🔐 alternative is still not available), then the token can be replayed to activate PIM roles. 

As long as MFA claims are present in the token, Ca policy will not prompt for MFA, for eligible role activation in PIM, and even if we use a " require stronger authentication method ( of a non-phishing-resistant kind like Microsoft authenticator or another software-based authenticator app)", in Ca policy experience remains the same. 

By enforcing re-authentication and MFA ( or if possible, non-SMS-based MFA), We can reduce the vulnerability gap significantly, especially when rolling out the phishing-resistant MFA is not viable.


