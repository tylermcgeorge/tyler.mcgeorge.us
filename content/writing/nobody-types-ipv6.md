---
title: Nobody should type an IPv6 address
date: 2026-12-13
description: Why IPv6 stalled, why Kubernetes is heading the same way, and who should own the layer that hides them both.
brief: "Powerful infrastructure stalls when people have to work in its raw form. IPv6 lost years because NAT, proxies and private address pools got good enough first, and Kubernetes risks the same fate under its YAML. The fix for both is the same: people state intent, and tooling generates the rest. Own that thin layer of intent, rent the heavy engine beneath it, and keep the people who can read the layer below for the night it leaks."
---
For most of my career, IPv6 has been nearby. Every few years it was going to be the year, and every few years the networks I worked on found another way to need it a little less. The protocol is well designed. The problem was never the protocol.

## Why IPv6 stalled

IPv6 was burdensome for long enough that everything else learned to live without it. NAT stretched IPv4 much further than anyone planned. Reverse proxies put a handful of public addresses in front of thousands of services. Docker and Kubernetes gave every workload a private address pool behind a translator. VPNs and stretched networks connected sites without anyone having to think about global routability. Several generations of software, and of the developers who wrote it, grew up assuming a private address behind something that translates it.

IPv6 also arrived carrying weight. IPsec was developed alongside it, and every IPv6 node was required to implement it, with the promise that any two hosts could talk securely end to end. The requirement wasn't relaxed until 2011, and it made early stacks heavier to build and ship.

The bigger effect came from IPsec's other life. It was also defined for IPv4, where it became the tunnel that let organizations stretch their networks around the world, relatively securely, without ever adopting globally routable addressing. Private RFC 1918 space inside, a few public addresses at the edge and encrypted tunnels in between became the standard enterprise design. By the time IPv6's burden came off, the workarounds had become the architecture.

That design also shaped how a generation of engineers thinks about security. Private addresses came to feel safe and public addresses dangerous, as if the address itself were the control. Apply that model to IPv6, where every address is globally routable, and the whole network looks dangerous, so adoption stalls again. But the address was never the control; the policy at the boundary was. That's still true in IPv6: a stateful firewall that denies inbound traffic by default protects a public address just as well as a private one.

## The rule I'd adopt

**No human should type an IPv6 address. Ever.** No manual allocations, no hand-written DNS records, no pinging a v6 address from a workstation as a health check. Addresses should come from automation, be published to DNS by that same automation, and be monitored by tools that report health by name.

A 128-bit address isn't a usability bug to put up with. It's a sign that you were never meant to type it. The interface to an IPv6 network is names, intent and health signals; the addresses are output.

Mechanical engineers have a name for this: *design intent*. In a parametric CAD model you constrain what matters, such as this hole stays centred and these faces stay parallel, and the geometry follows. Change a dimension and the model updates without breaking what you meant. Infrastructure should work the same way. Addresses and manifests are the geometry.

## Kubernetes is next

I run Kubernetes in my homelab, and I see the same pattern forming. An app that would be a one-line `docker run` takes six files and about 150 lines of YAML in my lab: a namespace, a deployment, a service, an ingress, a volume claim, and the Kustomize wiring that lets Flux apply them from Git. Every line is reasonable. Together they're a tax paid on every app, by every team, forever.

The power underneath is real. Declarative state with continuous reconciliation is what GitOps is built on, and I wouldn't give it up. The weight comes from what's piled on top: YAML that templates YAML, patches on the templates, and custom resources that each invent a small language of their own. Even the whimsy has aged. Pods, charts and nautical names were charming when the project was young; in a grown-up enterprise they read like a career professional still using the handle they picked at twelve.

The fix is the same as for IPv6. I don't want to edit my Flux repository to deploy an app. I want to say *this image, this hostname, this much storage, behind sign-in*, and have tooling write the manifests, which then go through review like any other change.

## The same pattern, everywhere

Once you see it, it's the direction of most infrastructure work:

- **GitOps provisioning:** engineers describe the service they need, and the pipeline produces the configuration.
- **Zero-touch provisioning:** a device arrives, identifies itself, and gets its configuration from a source of truth, with no one at a console.
- **AI agents:** the newest way to turn intent into the verbose middle layer, with review as the safety net.

Intent in, configuration out, review in between. The verbose layer still exists; people just stop writing it by hand.

Networking tried to sell this idea as *intent-based networking*, mostly inside one vendor's controller. The idea was right. Owning the intent yourself is the part that matters.

## Where I've done it, and where I haven't

My homelab has small versions of this already. DNS records are code on an open-source engine, and a helper of my own turns one line, a name and an address, into both the forward record and its matching reverse record, so one can't exist without the other. A pipeline pushes the result, and a nightly check fails if anyone changes a record by hand. Static sites on Kubernetes share one web server, so adding a site is one short file instead of a new set of manifests.

The gap is just as visible. My one standalone app is the 150 lines above, written by hand. My DNS helper still takes an IPv4 address that a person typed, and the lab doesn't run IPv6 yet. A tool that turns a one-line app description into reviewed Flux manifests is the next thing I want to build.

## Who owns the layer in between

Hiding the verbose layer means something has to generate it, and someone has to own that something. That's the buy-or-build decision every infrastructure leader knows: buy a vendor platform and accept lock-in and the next contract revision, or build your own and accept that the enterprise now depends on a software team.

My answer is **own the intent, rent the engine.**

- **Rent the heavy machinery.** Kubernetes, Flux, DNS automation and address management: buy them or adopt open source. Building them yourself means owning a software product forever.
- **Own the thin layer.** Your naming and addressing standards, the one-line description of an app, what "a service" means in your business. No vendor sells that, and it's small enough to keep.
- **That's also the answer to lock-in.** If the description of intent is yours, the engine underneath can be replaced. When a vendor rewrites the contract, you swap the engine, not every engineer's workflow. Broadcom's VMware changes showed the whole industry what it costs when operations are written in one vendor's terms.
- **Keep it thin.** If the custom layer needs a dedicated development team, you've built a product, and you should cost it like one.

AI changes the maths, but not all of it. Agents make the thin layer much cheaper to build and maintain. They don't remove ownership: someone still reviews it, carries the pager and decides what it should do.

## When the abstraction leaks

Abstractions leak, usually at 2 a.m. When the layer on top breaks, someone has to read the YAML, or trace the IPv6 path hop by hop. So the rule is that no human should *have* to type the verbose layer, not that no human *can*. The organization still needs people who understand what's underneath; it just stops spending their days on it.

## The question to ask of any platform

What does an engineer actually have to type? If the answer includes addresses, manifests, or anything a machine could have generated from a sentence of intent, the platform isn't finished yet.
