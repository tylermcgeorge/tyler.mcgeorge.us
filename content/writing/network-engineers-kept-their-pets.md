---
title: Network engineers kept their pets
date: 2026-12-22
description: Systems administrators learned to treat servers as replaceable. Network engineers kept a quieter kind of pet, the numbering plan, where meaning lives in addresses people memorize. What that costs, where plans still earn their place, and why DNS was the answer all along.
brief: "Networks are still full of numbers that mean something only to the people who memorized them: this address is always the name server, that block is always for management. It feels like order, but it's knowledge kept in heads, and it fails when environments are combined or plans change. Meaning belongs in names, in segments with stated purposes and rules, and in systems that hand out numbers. Leaders can test their exposure by asking what would break if one site were numbered differently."
---
I was once helping bring a new network online, and the address block we would use, based on our default subnet layout, was already in use on the other side. The suggestions came quickly, and all of them kept the old pattern recognizable: add a 1 to the second number, or subtract 8 from the third. I said it didn't matter, and that we should ask the network's owner for a block that was free in their plan. Someone joked that a real network engineer wouldn't say that.

It was a joke, and I took it as one. But it stayed with me, because it was half right. Network engineering does have a habit that marks you as one of us: numbers that mean something. In [From pets to livestock](/writing/pets-to-livestock/) I wrote about learning to treat servers as replaceable. This essay is about the pets network engineers kept after the rest of IT started letting theirs go.

## The burrow

Somewhere along the way, systems administrators mostly settled the argument about pets and cattle. Network engineers were allowed to keep their pets, and not only the devices, like the core firewall with a whimsical name. They kept something bigger: a burrow.

The burrow is the warm, familiar nest of numbering habits that makes a network feel like home. The name server is always `.53`. Management always uses the same block. The uplink is always the last port. The voice network is always the same VLAN (a virtual network that separates traffic on shared switches). Inside the burrow, everything is where you expect it, and any change feels like an intrusion.

None of that meaning is in the network. An address is just a number. If the name server lived at `10.0.0.53`, everyone would know it on sight, but `192.168.67.211` would work exactly as well. The equipment doesn't care. Only the people do, because the meaning lives in their memory.

## Magic numbers

Programmers have a name for this: *magic numbers*. A magic number is a value written into code whose meaning exists only in its author's head. Why is the timeout 37? Why does this loop stop at 1,024? The standard fix is to give the value a name, so the code says what it means and the number can change without anyone hunting for every place it appears.

`.53` is a magic number. So is "the top eighth of the block". The network equivalent of a named constant is a name and a stated purpose: a DNS name for the service, a segment with a policy for the role.

What makes this hard is that much of the advice network engineers learn recommends the burrow. Guides still suggest giving each type of device its own range within every subnet, or keeping the things you monitor in the first twenty addresses of each subnet, so that people and tools can find them by position. It's tidy, it's predictable, and it's meaning stored where only people who know the convention can read it.

Some magic numbers earn their place. A device can't look up a name until it knows a name server, so name servers need addresses people can type into a configuration. That's why some of the most memorable addresses on the internet belong to public name servers: `1.1.1.1`, `8.8.8.8`, `4.2.2.4`. Gateways are the same. A device usually needs its gateway before it can reach a name server at all, so nobody looks one up by name. (IPv6 can find its gateway automatically, but that's another story.) Those exceptions are few, and each has a reason anyone can state. The trouble starts when the habit spreads to everything else.

## A name and a policy, or just a position

Here's the kind of rule every network has somewhere: "Don't use the top eighth of that block. That's for the public-facing web servers."

The right answer is: "Then the public-facing web servers belong in the public-facing web server network." A separate segment, with its own name, its own purpose and its own firewall policy, written down where people and tools can read it. Once the meaning lives there, which numbers the segment uses is a detail nobody has to remember.

That's the line I'd draw: **if a range means something, give it a name and a policy. If it only has a position, it's tribal knowledge.**

## How the burrow fails

Here's how it goes wrong. The details are generalized, but the pattern is one I've seen.

An organization has a standard numbering plan for its main environment, and a second standard plan for a backup site. That covers almost every project. Then a project needs four environments. Engineers working from memory reach for the patterns they know, and three of the four end up with the same VLANs, the same subnets, and the same firewall cluster ID.

The cluster ID is the detail almost nobody thinks about. Firewalls that run in pairs for redundancy often share a predefined virtual hardware address, so either one can take over without the rest of the network noticing. The cluster ID decides which address the pair uses, and it exists so that more than one pair can live in the same network. Three pairs with the same ID all claim the same hardware address.

Each environment works fine on its own. The trouble starts when they need to be joined. The shared VLANs can't simply be extended between sites, because they collide. The subnets overlap, so traffic can't be routed between them without translation. And the firewall pairs can't even share a link, because both ends would be using the same hardware address.

Untangling that takes weeks, and not just of engineers: the leaders, project managers and customer relationship owners who have to agree what changes, when, and at what risk. Even then, some sites may never be able to connect directly. No single engineer made a mistake. Each one followed a pattern that had always worked. The pattern was the pet.

## Plans aren't the problem

I'm not against address plans. I like an elegant layout as much as anyone. What I'm against is forcing everything into a layout when it doesn't naturally fit.

Some conventions are just sensible defaults. A gateway at `.1` is an organizational standard: an *opinion*, in the sense I used in [From pets to livestock](/writing/pets-to-livestock/), and a harmless one. Vendors have opinions too. Microsoft Azure's private peering asks for a /30, a subnet with just two usable addresses, and simply assumes it gets the second one. That's Azure's opinion, not a technical requirement, and it's fine, as long as everyone knows it's an opinion and not a law of networking.

My own designs are full of opinions like these. The upstream side of a link gets the first usable address: on a small transit network between a core site and a satellite, the core takes the first. On a subnet for hosts, I keep the next four addresses free, for the routers' own addresses behind a shared virtual gateway, and for the extra or temporary leg a firewall migration might need. The difference from the burrow isn't whether there's a pattern. It's whether the pattern has a reason someone can state, and whether things that don't fit it are allowed not to. A company with twenty locations that numbers each one `10.<location>.0.0/16` has made a plan with meaning, and that's probably fine, even if the range for a store that closed is never used again. But if each of those locations needs 200 addresses, giving every one of them 65,536 is waste. If one needs 500, maybe there's a better fit, or maybe the numbers themselves don't need to mean anything at all.

Plans made too early have their own cost. Someone I used to work with called it *platting* (you know who you are, and if you're reading this, text me), after the subdivision plat: the surveyed map a developer files to divide land into lots and streets before a single house goes up. When a new platform or service was going out to every satellite location, we laid out the whole address and VLAN plan first: a /22 for the rollout, carved into a /28 for each site, every site from the same template. It generally worked out well: every site came out the same, and the planning was done before the first one went live. But sometimes the first two or three sites went live, then a problem with the platform cancelled or delayed the rest, and the plan was left holding large blocks of address space that didn't fit the next platting exercise. Like a subdivision that stopped building, the lots were drawn and nothing ever moved in.

My own homelab went through this change. I used to spend hours planning blocks of ten within each subnet by function: one range for container hosts, another for databases. Now I don't care which address anything gets, because my DNS automation keeps track of them. The numbering my virtualization platform gives its virtual machines confounds me more than my IP addresses do.

I still plan some things. I've laid out around a hundred storage networks and their subnets ahead of time, because I'll need them eventually. That plan is headed for an address-management system, a tool whose job is handing out and recording numbers, so I'll never need to remember it.

## Routing needs are requirements

The strongest argument for meaningful numbering is route summarization: grouping addresses so routers can carry one route instead of hundreds. It used to be essential. Modern routers can carry the full internet routing table for both IPv4 and IPv6, plus a regional exchange or two, so it's far less pressing than it was.

That doesn't make it an afterthought. As soon as a new architecture's requirements are known, ask what routes need to be learned where, and build a plan that respects what your carriers, interconnection partners and exchanges will accept. That plan is a design decision, recorded with its reasons, and an address-management system can keep the aggregates intact so nobody has to remember that a block must stay contiguous.

The difference matters: **a design requirement can be checked. Tribal knowledge can only be remembered.**

## DNS was service discovery all along

If numbers shouldn't carry meaning, names have to. The tool for that has been in every network for forty years.

DNS is the classic service-discovery system. An MX record says where a domain's mail goes. The `www` record says where its website lives. Those are services, and DNS has been telling clients how to find them since the 1980s. They're so ingrained that we forget that's what they are.

DNS can do more. The SRV record is the general form of the same idea: for any service, it says which hosts provide it, on which port, and in what order of preference. I expected more software to use SRV records by now, and I haven't seen it happen. When service discovery was reinvented for the container era, the conversation went straight past DNS without a second look. Some of the new tools even answered queries over plain DNS. HashiCorp's Consul, which I ran for a while, would answer service lookups that way, and I thought it was brilliant. It never became the default.

The practical step is smaller than any of that: name things by role, not by machine. Configuration, documentation and people should ask for the logging service or the time server, and DNS should answer with whatever provides it today. Then the number behind it can change, and nothing that matters has to. It's the same point I made in [Nobody should type an IPv6 address](/writing/nobody-types-ipv6/): addresses long enough that nobody can memorize them were never meant to be memorized.

## Leaving the burrow

You don't have to renumber anything to start.

- **Find your magic numbers.** List the addresses, ranges and VLANs people know by heart. Each one is meaning that lives in someone's memory.
- **Give each meaningful range a name and a policy.** If a block means "public web servers", make it a segment with that name and its own rules, recorded where tools can read it.
- **Refer to names, not numbers.** In configuration, in documentation, in conversation. Make DNS answer for roles.
- **Let a system hand out numbers.** An address-management tool should assign and record addresses, and keep any aggregates routing needs.
- **Write routing requirements into the design.** What must be learned where, and what partners will accept, decided early and recorded with reasons.

## For leaders

You don't need to know what a VLAN is to see the risk. Ask:

- **What would break if one of our sites were numbered differently from the others?** If the honest answer is "people's assumptions", that knowledge lives in heads.
- **Could two of our environments be connected tomorrow?** Or do they overlap in ways nobody has checked?
- **Who owns the address plan: a system, or a few people?** If it's people, the plan leaves when they do.
- **When we combine with another organization, or win a large new customer, whose numbering wins?** The answer should come from a design, not from habit.

A network should be able to change its numbers without changing its meaning. Until it can, the numbers are pets.
