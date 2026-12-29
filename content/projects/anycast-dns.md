---
title: Anycast DNS with four layers of failover
date: 2026-12-06
description: Replacing a pair of hand-built DNS servers with health-checked anycast nodes built from code, and planning what answers when each layer fails.
brief: "A single point of failure replaced with a service that keeps answering when servers fail, and servers rebuilt from code instead of repaired by hand. The real work was the planning: for every layer, deciding what answers when it fails before it happens, not during an outage."
context: Homelab
---
## The problem

DNS in my homelab ran on two hand-built BIND servers. Clients had to know both addresses, and losing one meant timeouts until each client fell back to the other. Both servers were configured by hand, so rebuilding one meant reconstructing it from memory (mine, which is not a source of truth).

I wanted three things: one address for clients that keeps answering through a server failure, servers rebuilt from code instead of repaired by hand, and a clear answer to "what happens when *that* fails too?" (There's always a *that*.)

## The design

Clients use a single service address. Four tiers can answer for it, and each takes over only when every tier above it is gone:

| Tier | Who answers | How it's chosen |
|---|---|---|
| 1 | Two DNS nodes, one per Proxmox host | Both announce the address over BGP with equal cost, so the core switch spreads queries across them |
| 2 | A recursor on the core host | Announces the same address at a lower preference, for a cluster-wide outage |
| 3 | The old BIND servers | Static routes with a high administrative distance, while they're being retired |
| 4 | A public resolver | The firewall redirects the address only when nothing inside answers |

Try it: break a node below and watch the switch's route change.

{{< anycast-demo >}}

Each DNS node runs PowerDNS Recursor with a local authoritative secondary, plus FRR to speak BGP to the core switch. A health check queries both every two seconds: the secondary, past the recursor's cache, and the recursor's blocklist with a known-bad test name. After three failures the node withdraws its route, in about five seconds. After three successes it announces again. Short BGP timers, and no graceful restart for these peers, make a dead node's route disappear at once or within nine seconds.

Zones live in Git. A pipeline pushes them to a hidden primary on the core host and to the public registrar, and the nodes follow by NOTIFY and zone transfer. Every night the pipeline compares live answers with the repository, so a change made outside Git shows up the next morning (whoever made it).

## Testing the failure modes

I drilled each tier *before* relying on it:

- **One node:** stopping its health check made the switch drop to a single next hop within seconds while clients kept resolving. It came back in about six seconds.
- **Both nodes:** draining both moved the address to the core host's recursor, and internal and VPN clients kept resolving.
- **Everything internal:** with every tier drained, the firewall's last-resort redirect answered.

## Result

Both nodes are built from code, Terraform for the containers and Ansible for everything on them, so replacing one is a pipeline run rather than an evening. Maintenance drains a node by stopping its health check, and a reboot drains it by itself. The old BIND servers are in a watch period, logging any client that still queries them directly, before they're switched off.
