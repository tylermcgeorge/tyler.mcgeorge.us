---
title: Nobody should type an IPv6 address
date: 2026-12-13
description: Why IPv6 stalled, why Kubernetes is heading the same way, and who should own the layer that hides them both.
brief: "Powerful technology stalls when people have to work with it in its raw form. The internet's newer addressing system lost two decades because workarounds got good enough first, and the most popular platform for running applications is heading the same way under its configuration files. The fix for both is the same: people say what they want, and tooling produces the detail. Own that thin layer of intent, rent the heavy machinery beneath it, and keep people who understand the layer below for the day it breaks."
---
For most of my career, IPv6 has been nearby. It's the internet's newer addressing system, designed because the original one, IPv4, was running out of addresses. The difference is easy to see. An IPv4 address looks like `192.0.2.10`; an IPv6 address looks like `2001:db8:4a2f:91c0:5e1:7ff:fe21:3b7`. Every few years it was going to be *the* year, and every few years the networks I worked on found another way to need it a little less. The protocol is well designed. The problem was never the protocol.

This essay is about IPv6, and about Kubernetes, and really about neither (bear with me). Both are powerful, well-designed technologies that ask people to work with them in their raw form, and both show the same pattern that I think governs most technology adoption: the real world demands nuance and detail, and a technology only lands when someone packages that nuance so people can work in terms of what they want, not how the machinery gets it.

## Why IPv6 stalled

If you've spent your career hearing that IPv6 was about to arrive, and never noticed it happen, there are two answers to "what happened?"

The first is that the predictions assumed running out of IPv4 addresses would force everyone to switch. It never did. The workarounds kept working, so the deadline kept moving -- and each year's "this is the year" was right about the shortage and wrong about the pain.

The second is that in places, IPv6 did arrive, and nobody noticed. A large share of the traffic from phones to the biggest websites already runs over it, managed entirely by carriers' and providers' automation, and no user ever sees an address. Most people were using IPv6 on their phones long before they realized it (if they realize it even now). For a business that's no longer a curiosity: being mobile-friendly increasingly means publishing services that work natively over IPv6, or surviving the large shared translators (*carrier-grade NAT*) that carriers put in front of the old addresses.

Where IPv6 is invisible, it succeeded. Where people have to manage it by hand (as in most enterprise networks), it stalled. That's the pattern this essay is about.

The longer history matters too, because it explains a mindset that's still holding IPv6 back.

IPv6 was burdensome for long enough that everything else learned to live without it. NAT, which lets many devices share one public address, stretched IPv4 much further than anyone planned. Reverse proxies, front doors that forward traffic to the services behind them, put a handful of public addresses in front of thousands of services. Container platforms like Docker and Kubernetes gave every application a private address behind a translator. VPNs connected offices and data centers without any of them needing addresses reachable from the internet. Several generations of software, and of the developers who wrote it, grew up assuming a private address behind something that translates it.

IPv6 also arrived carrying weight. IPsec, a standard for encrypting traffic between networks, was developed alongside it, and every IPv6 device was required to implement it, with the promise that any two hosts could talk securely end to end. The requirement wasn't relaxed until 2011, and it made early stacks heavier to build and ship.

The bigger effect came from IPsec's other life. It was also defined for IPv4, where it became the tunnel that let organizations stretch their networks around the world, relatively securely, without ever adopting addresses that are reachable from anywhere on the internet. Private addresses inside (the "RFC 1918" ranges engineers know by number), a few public addresses at the edge and encrypted tunnels in between became the standard enterprise design. By the time IPv6's burden came off, the workarounds had *become* the architecture.

That design also shaped how a generation of engineers thinks about security. Private addresses came to feel safe and public addresses dangerous, as if the address itself were the control. Apply that model to IPv6, where every address is public by design, and the whole network looks dangerous, so adoption stalls again. But the address was never the control; the *policy* at the boundary was. That's still true in IPv6: a firewall that blocks incoming traffic unless it's a reply to something sent from inside protects a public address just as well as a private one.

## The rule I'd adopt

**No human should type an IPv6 address. Ever.** No handing out addresses by hand, no hand-written DNS records, no typing an address into a terminal to check whether something is up. Addresses should come from automation, be published to DNS, the internet's directory of names, by that same automation, and be monitored by tools that report health by name.

An address that long isn't a usability bug to put up with. It's a sign that you were never meant to type it. The interface to an IPv6 network is names, intent and health signals; the addresses are output. Intent in, configuration out.

Mechanical engineers have a name for this: *design intent*. In a parametric CAD model you don't draw the final shape; you state the rules that matter (*this hole stays centered*, *these faces stay parallel*), and the geometry follows from them. Change a dimension and the model updates without breaking what you meant. Infrastructure should work the same way. Addresses and configuration files are the geometry.

## Kubernetes is next

Kubernetes is the most widely used platform for running applications in containers. I run it in my homelab, and I see the same pattern forming. An app that would be a one-line `docker run` takes six configuration files and about 150 lines in my lab, describing where the app lives, how to run it, how to reach it, where its data goes, and how the automation that deploys it should find all of that. Every line is reasonable. Together they're a tax paid on every app, by every team, *forever*.

The power underneath is real. Describing what you want and letting the system keep reality matching it is the core idea behind *GitOps* (managing infrastructure through reviewed code), and I wouldn't give it up. The weight comes from what's piled on top: configuration that generates configuration, patches on top of that, and add-ons that each invent a small language of their own. Even the whimsy has aged. Pods, charts and nautical names were charming when the project was young; in a grown-up enterprise they read like a career professional still using the handle they picked at twelve. (No judgment. Mostly.)

The fix is the same as for IPv6. I don't want to edit dozens of configuration files to deploy an app. I want to say *run this app, at this name, with this much storage, behind sign-in*, and have tooling write the configuration, which then goes through review like any other change.

## The same pattern, everywhere

Once you see it, it's the direction of most infrastructure work:

- **GitOps provisioning:** engineers describe the service they need, and the pipeline produces the configuration.
- **Zero-touch provisioning:** a device arrives, identifies itself, and gets its configuration from a source of truth, with no one at a console.
- **AI agents:** the newest way to turn intent into the verbose middle layer, with review as the safety net.

Intent in, configuration out, review in between. The verbose layer still exists; people just stop writing it by hand.

Networking tried to sell this idea as *intent-based networking*, mostly inside one vendor's controller. The idea was right. Owning the intent *yourself* is the part that matters.

## Where I've done it, and where I haven't

My homelab has small versions of this already. DNS records are code on an open-source engine, and a helper of my own turns one line (a name and an address) into both directory entries a host needs -- name to address, and address back to name -- so one can't exist without the other. A pipeline pushes the result, and a nightly check fails if anyone changes a record by hand. Static sites on Kubernetes share one web server, so adding a site is one short file instead of a new set of configuration files.

The gap is just as visible. My one standalone app is the 150 lines above, written by hand. My DNS helper still takes an IPv4 address that a person typed, and the lab doesn't run IPv6 yet. (I'm aware of the irony.) A tool that turns a one-line description of an app into reviewed configuration is the next thing I want to build.

## Who owns the layer in between

Hiding the verbose layer means something has to generate it, and someone has to own that something. That layer is where the nuance lives, and turning nuance into something usable means making decisions: how things are named, what a standard service looks like, which options exist and which don't. In other words, *opinions*.

That reframes the buy-or-build decision every infrastructure leader knows. Vendors solve the nuance problem by packaging their opinions into a platform: convenient, supported, and theirs, along with the lock-in and the next contract revision. Open source gives you a superb engine and no opinions at all, so your own team has to supply the same nuance and design a vendor would, and the enterprise now depends on that team. Either way, you're choosing *whose* opinions run your business.

My answer is **own the intent, rent the engine**: keep the opinions that are specific to your business, and buy or adopt the machinery that isn't. I take that question further, into how businesses buy tools and whose opinions they end up running on, in [You're not buying software. You're buying opinions.](/writing/buying-opinions/)

- **Rent the heavy machinery.** Platforms like Kubernetes, deployment automation, DNS and address management: buy them or adopt open source. Building them yourself means owning a software product forever.
- **Own the thin layer.** Your naming and addressing standards, the one-line description of an app, what "a service" means in your business. No vendor sells that, and it's small enough to keep.
- **That's also the answer to lock-in.** If the description of intent is yours, the engine underneath can be replaced. When a vendor rewrites the contract, you swap the engine, not every engineer's workflow. Recent licensing changes across the virtualization market showed the whole industry what it costs when operations are written in one vendor's terms.
- **Keep it thin.** If the custom layer needs a dedicated development team, you've built a product, and you should cost it like one.

AI changes the math, but not all of it. Agents make the thin layer much cheaper to build and maintain. They don't remove ownership: someone still reviews it, carries the pager and decides what it should do.

## When the abstraction leaks

Abstractions leak, usually at 2 a.m. (they have a sense of timing). When the layer on top breaks, someone has to read the raw configuration, or trace the traffic hop by hop. So the rule is that no human should *have* to type the verbose layer, not that no human *can*. The organization still needs people who understand what's underneath; it just stops spending their days on it.

## The hardest shift is in people

The "private is safe" habit is one example of a wider pattern: the mental models that made us good at the old way are what slow us down in the new one. I'm not exempt. After years as a network engineer, I'm still more comfortable at a Junos command prompt than in a configuration file in a code editor... even though I argue for the second. That comfort isn't a flaw; it's where the expertise lives. It does mean that adopting a new way of working is a people problem before it's a technology problem, and the people who need to shift most are often the most senior.

The most common way I've seen this stall is the fallback. A team provisions new services through code, then fixes something urgent by changing the live service directly, and the code quietly stops matching reality. There are usually three causes. The tooling isn't mature enough yet to express every change, so people reach around it. The live fix isn't followed up with the matching code, because the urgent part is over. And underneath both, the team hasn't yet absorbed that the code owns the service's whole life, every change until it's retired, not just its first day. My homelab runs a nightly check that fails whenever the code and reality disagree, because good intentions don't catch drift; checks do.

## Four questions for any platform

- **What does an engineer actually have to type?** If the answer includes addresses, configuration files, or anything a machine could have produced from a sentence of intent, the platform isn't finished yet.
- **Who owns the description of what we want?** If it lives only inside one vendor's product, so does your negotiating position.
- **Who can still read the layer below?** Automation should take that work off people's plates, not take the knowledge out of the building.
- **Have we budgeted for the shift in how people work, not just for the tool?** Training, mature tooling, the discipline to keep the code true after every live fix, and time for people to trust a change nobody typed by hand.

IPv6 will arrive the same way everything else does: not when engineers finally get used to typing it, but when nobody has to.
