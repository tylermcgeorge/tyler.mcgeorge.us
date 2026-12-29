---
title: From pull request to production
date: 2026-12-12
description: One change followed through the pipeline, with mock Terraform, DNS and Ansible, the plan a reviewer sees, and the two-step, labeled process for deleting anything.
brief: "How a change reaches production without surprises. The reviewer sees exactly what will happen before it happens, the pipeline applies only what was reviewed, and deleting anything takes a deliberate second step. It's the pattern behind GitOps provisioning at any scale: changes are fast because they're visible, and safe because nothing happens that wasn't reviewed."
context: Homelab
---
Every change to my homelab goes through the same path: a branch, a pull request that shows exactly what will happen, a review, and a pipeline that applies what was reviewed. Here is one made-up change followed end to end. The names and addresses are examples (documentation ranges), but the shape of the code and the checks are the *real* ones.

**The change:** a new photo app needs a storage share, a DNS name, and the NFS client on the hosts that will mount it.

## 1. Write it as code

Storage is Terraform. The share is a resource, and its comment says that Git owns it, so anyone looking at the storage server's UI knows not to edit it there:

```hcl
# Media for the photo app. Mounted read-write by the app's hosts only,
# over the storage VLAN, which is never routed.
resource "truenas_share_nfs" "photos_media" {
  path     = "/mnt/bulk/photos-media"
  comment  = "Managed via GitOps - photo app media"
  networks = ["198.51.100.0/24"] # storage VLAN
  hosts    = []
}
```

DNS is code too, with DNSControl. One helper line creates the forward record and its reverse (PTR) record, so the two can never drift apart:

```js
// hosts/lab.example.net.js
HOST("photos", "lab.example.net", "192.0.2.40");
```

Host configuration is Ansible. The task says what should be true, not how to get there, so running it twice changes nothing the second time:

```yaml
# roles/nfs_client/tasks/main.yml
- name: Install the NFS client
  ansible.builtin.apt:
    name: nfs-common
    state: present
```

## 2. The pull request shows what will happen

Nobody reviews code alone; they review its *effect*. On every pull request, CI runs the Terraform plan, a dry run of each affected playbook, and a DNS preview, then posts one summary:

```text
terraform/storage    Plan: 1 to add, 0 to change, 0 to destroy
  + truenas_share_nfs.photos_media
      path     = "/mnt/bulk/photos-media"
      networks = ["198.51.100.0/24"]

ansible/apps         check mode: 1 changed
  apps-1  nfs_client : Install the NFS client  changed

dns                  2 corrections
  lab.example.net         CREATE A   photos  192.0.2.40
  2.0.192.in-addr.arpa    CREATE PTR 40      photos.lab.example.net.
```

The review is about that summary: is this the right network, the right name, the only change? A plan that says "1 to add" when the author expected one thing is the cheapest place to catch a mistake (much cheaper than the morning after).

## 3. Guardrails on the apply

After the merge, the runner on the core host applies exactly the plan it just made and showed -- never a fresh guess. A few rules keep that safe:

- **Deleting needs a second, deliberate step.** See below: it's the guardrail that matters most.
- **Some things can never be deleted from CI.** A short list of protected resources, such as the dataset holding the Git server's own data, is refused at every stage, with or without permission. Changing that list is itself a reviewed change to the pipeline.
- **Adopting before managing.** Something built by hand is first imported into Terraform with an import block, unchanged, and only then changed in a later pull request. The first plan must say "1 to import, 0 to change".
- **Secrets never enter the repository** in plain text: the pipeline reads them from CI secrets, and Kubernetes secrets are encrypted with SOPS.
- **Checks use read-only accounts.** Looking at a host or a switch never needs the credentials that change it.

### Deleting something on purpose

A plan that destroys something is the one kind of change the pipeline won't apply on its own. That includes a *replacement*, where a changed setting makes Terraform delete a resource and create a new one: a dataset replaced is a dataset emptied. So a destroy is reviewed *twice*, and every step leaves a visible trail.

Say a pull request (#42 here) retires the photo app's share. This is what happens:

1. **The pull request is flagged.** The plan still passes, so it can be reviewed, but the summary comment opens with a warning and lists exactly what would be destroyed. CI labels the pull request `destroy/pending`. If a later push drops the destroy, the label comes off again.

   ```text
   > ⚠️ This PR destroys or replaces resources. After the merge, the run on
   > main refuses to apply it: then run the workflow by hand, mode apply,
   > with allow_destroy checked. Labeled destroy/pending until that run succeeds.

   terraform/storage    Plan: 0 to add, 0 to change, 1 to destroy
     - truenas_share_nfs.photos_media
   ```

2. **The merge doesn't apply it.** The run on `main` stops with "Refusing to apply a plan that destroys resources". That's expected, and it's on purpose: merging is not enough to delete anything.

3. **CI opens a tracking issue**, *Apply the destroys merged in #42 (allow_destroy)*, also labeled `destroy/pending`. It lists the resources and how to apply them. Until it's done, `main` and the real infrastructure differ, so the nightly drift check fails, and it comments on the issue each night as a reminder.

4. **A person applies it by hand.** From the Actions tab: **Run workflow** on `main`, mode **apply**, with **allow_destroy** checked. That's the second review: someone has to choose, on purpose, to delete.

5. **CI closes the loop.** When that run succeeds:
   - its summary on #42 says "✅ Destroys applied with allow_destroy";
   - #42's label changes from `destroy/pending` to `destroy/applied`;
   - the tracking issue gets a comment linking the run, the same label change, and is closed.

   If the run fails instead, both stay `destroy/pending`, and the issue gets a comment saying it's still not applied.

The labels make the state searchable at a glance: anything `destroy/pending` is a deletion that was approved in review but hasn't happened yet. Most of all, nothing is *ever* deleted as a side effect of merging something else.

## 4. After the merge, keep checking

Every night the same pipelines run again in check-only mode: a Terraform plan and an Ansible dry run, expecting no changes. If anything would change, something was changed outside Git (or a merged destroy is still waiting), and the run fails.

- **One issue per failing check, not one per night.** The first failure opens an issue, assigned to me, with a push notification. Later failures update that same issue (the latest run, how many nights in a row) instead of piling up new ones.
- **It closes itself.** The next passing check, or an apply on `main` that brings reality back in line, comments and closes it.
- **A watchdog watches the watcher.** Each nightly job also pings an outside heartbeat service, so a check that silently stops running gets noticed too. (Silence is the failure mode nobody alerts on.)

## Why bother

For a homelab, this is more process than strictly needed (a lot more, honestly). That's the point: it's where I practice the habits I want in production networks. Every change is visible before it happens, reviewed against its effect, applied the same way every time, and checked afterwards. The same pipeline also lets me work with an [AI agent as a pair engineer](/homelab/#an-ai-pair-engineer-with-guardrails), because its changes go through exactly the same gates as mine.
