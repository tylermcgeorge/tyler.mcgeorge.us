---
title: A homelab built from pull requests
description: Layered infrastructure where every change is a reviewed pull request, from a core switch running BGP to a Kubernetes cluster managed by Flux.
brief: "I run my home infrastructure the way I'd want a company's run. Every change is code, reviewed in a pull request and applied by a pipeline, so nothing depends on someone remembering how it was built. The design starts from one question, what do I need to fix things when everything is broken, and an AI agent works on it under the same guardrails as a person: its own identity, read-only access to hosts, and a human review of every change."
---
My homelab runs the services my household uses every day: Git hosting, single sign-on, DNS, file storage, home automation, and a growing set of web apps. I run it the way I'd want a production network run. Every change is written as code, reviewed in a pull request, and applied by a pipeline.

{{< homelab-diagram >}}
Each layer depends only on the layers beneath it. The core host has to keep running with the virtualization cluster down, because it holds the tools needed to bring that cluster back.
{{< /homelab-diagram >}}

## Layers, not a pile of servers

The design starts from one question: **what do I need in order to fix things when everything is broken?**

- **Layer 0, the core host:** one small server that needs nothing else to run. It holds the Git server and its CI runner, the databases, single sign-on, the hidden primary DNS server, the edge reverse proxy and alerting. If the virtualization cluster is down, I can still change and apply code.
- **Layer 1, storage:** a TrueNAS server with SSD and hard-disk pools, serving NFS on dedicated storage VLANs that are never routed, with daily snapshots.
- **Layer 2, compute:** a two-node Proxmox cluster with a quorum device on the core host. It runs DNS resolvers, CI workers, virtual machines and a k3s Kubernetes cluster.

The layering isn't finished, and I track the gaps openly. The core host's container data still lives on TrueNAS NFS, so storage and the core host depend on each other. Moving that data to local disk is on the roadmap.

Open a layer to see what's in it, how it's managed, and why it's there.

{{< layers >}}

## The network

A Cisco Catalyst 3850 routes every internal VLAN in a single VRF. A Juniper SRX is the internet edge. Guest and VPN traffic is routed on the firewall rather than the switch, so it always crosses a security policy.

Services that need to survive a host failure are **anycast**: several servers announce the same address to the core switch over BGP, and each withdraws it when its own health check fails. DNS works this way ([how it fails over](/projects/anycast-dns/)), and so do the Kubernetes load balancers.

## Following one request

Here is what happens when you load this page, hop by hop. Each hop checks one thing, so a mistake in one place doesn't open the whole path.

{{< request-path >}}

## Everything is code

| What | How |
|---|---|
| Storage and VMs | Terraform for TrueNAS (datasets, NFS shares, snapshot tasks, the NFS server) and Proxmox (VMs, containers, backups) |
| Host configuration | Ansible roles for the DNS servers, CI runners and Kubernetes nodes |
| DNS | Zones in Git, pushed to the internal primary and to the public registrar |
| Kubernetes | Flux reconciles a separate apps repository; secrets are SOPS-encrypted |

A pull request shows the Terraform plan, a dry run of each playbook and a DNS preview before anyone merges. After a merge, the core host's runner applies exactly the plan that was reviewed, with a guard that refuses any destroy unless it was explicitly allowed. Every night the same pipelines check for drift, pending updates and expiring certificates. Each check pings an outside watchdog, so a check that silently stops running is caught too. (Who watches the watchmen? A watchdog, apparently.) [From pull request to production](/projects/pull-request-to-production/) follows one change through all of this, with example code.

## An AI pair engineer, with guardrails

Much of the recent work here was done with an AI agent (Claude Code), set up the way I'd want any new engineer set up:

- **Its own account.** It works under a separate Git identity, signs its commits, and proposes every change as a pull request. I review and merge; it never does.
- **Read-only on the hosts.** It can inspect switches, firewalls, hypervisors, storage and the cluster with read-only credentials. Anything that changes a host, it hands me as commands to run.
- **Same pipeline as me.** Its pull requests get the same plans, dry runs and checks, and nothing reaches the lab except through a reviewed merge.

The result is faster work without giving up the review and audit trail that make infrastructure as code worth doing. Local models run here too: Open WebUI for chat and ComfyUI for image generation.

## Kubernetes, added carefully

The k3s cluster is the newest layer, and the first apps on it were chosen to test one thing each:

- **Storage:** democratic-csi creates a ZFS dataset and NFS share on TrueNAS for each volume claim, on a storage VLAN of its own.
- **Ingress:** the core host's reverse proxy stays the edge for TLS and sign-in, and the cluster's ingress accepts traffic from that proxy alone, so nothing on the LAN can skip the login.
- **Load balancers:** MetalLB announces service addresses to the core switch over BGP from both nodes.
- **Failures:** Flux pushes failed reconciliations to the same alerting as everything else.

This site is served by that cluster: one shared web server for every static site in the lab, rather than a container per site.

## What I'd build differently at enterprise scale

This lab is built on the principles I'd use anywhere, and limited by things no enterprise should accept: one site, one person's budget, and hardware a generation or two behind. The principles carry over; the shapes don't.

- **Recovery comes from sites, not a special box.** Layer 0 exists because the lab has one site, and something has to survive the rest being down. An enterprise shouldn't have a single host that everything depends on. The same rule, *you can always fix it from somewhere*, becomes N+1 sites: each runs its own control plane and tooling, and any site can be rebuilt or covered by its sister sites.
- **Core routers hand off to fabrics.** The classic three-tier access, distribution and core design has had its day. One Catalyst 3850 routing every VLAN is fine for a house. At scale, core routers own the WAN, internet and inter-site edge, and hand off to EVPN-VXLAN spine-leaf fabrics: every leaf is one hop from every spine, capacity grows by adding switches, and segmentation crosses the fabric as VRFs instead of stretched VLANs.
- **No single device where one sits today.** Paired firewalls, diverse carriers, dual-homed hosts, and storage replicated between sites instead of one TrueNAS with snapshots.
- **More than one person on every change.** At home I review my own work and the agent's. An enterprise needs separation of duties: authors never approve their own changes, policy is enforced by the pipeline, and change windows are kept for the changes that truly need them.

What doesn't change: everything is code, every change is reviewed and applied by a pipeline, dependencies are explicit, and failure is tested before anyone depends on it. Those habits are cheap at home, and they're worth *even more* at scale.
