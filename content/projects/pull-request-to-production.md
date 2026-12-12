---
title: From pull request to production
date: 2026-12-12
description: One change followed through the pipeline, with mock Terraform, DNS and Ansible, the plan a reviewer sees, and the guardrails on the apply.
---
Every change to my homelab goes through the same path: a branch, a pull request that shows exactly what will happen, a review, and a pipeline that applies what was reviewed. Here is one made-up change followed end to end. The names and addresses are examples (documentation ranges), but the shape of the code and the checks are the real ones.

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

Nobody reviews code alone; they review its effect. On every pull request, CI runs the Terraform plan, a dry run of each affected playbook, and a DNS preview, then posts one summary:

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

The review is about that summary: is this the right network, the right name, the only change? A plan that says "1 to add" when the author expected one thing is the cheapest place to catch a mistake.

## 3. Guardrails on the apply

After the merge, the runner on the core host applies the change. A few rules keep that safe:

- **Destroys are refused** unless the pull request explicitly allows that resource. A typo that would delete a share fails the pipeline instead.
- **Adopting before managing.** Something built by hand is first imported into Terraform with an import block, unchanged, and only then changed in a later pull request. The first plan must say "1 to import, 0 to change".
- **Secrets never enter the repository** in plain text: the pipeline reads them from CI secrets, and Kubernetes secrets are encrypted with SOPS.
- **Checks use read-only accounts.** Looking at a host or a switch never needs the credentials that change it.

## 4. After the merge, keep checking

Every night the same pipelines run again with nothing to change. If the plan isn't empty, someone changed something outside Git, and an issue is opened with the difference. Each nightly job also pings an outside watchdog, so a job that silently stops running gets noticed too.

## Why bother

For a homelab, this is more process than strictly needed. That's the point: it's where I practise the habits I want in production networks. Every change is visible before it happens, reviewed against its effect, applied the same way every time, and checked afterwards. The same pipeline also lets me work with an [AI agent as a pair engineer](/homelab/#an-ai-pair-engineer-with-guardrails), because its changes go through exactly the same gates as mine.
