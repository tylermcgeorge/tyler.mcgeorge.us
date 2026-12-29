---
title: You're not buying software. You're buying opinions.
date: 2026-12-13
description: Every tool encodes someone's decisions about how work should be done. Why the business should make those decisions, and what to look for before you buy.
brief: "Every tool arrives with opinions about how your people should work. Buying someone else's opinions is dangerous, but planning, clear intent and a real understanding of your own processes can make it work. Rent what isn't your core business so your talent can focus on what is; the closer a tool sits to your flagship product, the more you need to own its opinions. And buy the ability to adapt the tool to how your business works, and to change it when the business changes, not just the demo."
---
Every tool you buy arrives with opinions. It has decided how a change should be requested, what a standard configuration looks like, which steps need approval and which data matters. Engineers have names for this ("opinionated software", "golden paths"), and in the right place it's a gift: someone else has already made a hundred small decisions well.

But those decisions are now running your business. That's the part that's easy to miss in an evaluation, and expensive to discover afterward.

## The business knows its business

I've worked in many organizations where the tool that was bought conflicted directly with how the business actually worked. Successful adoption meant changing how entire departments (sometimes the whole business) worked day to day. I've seen that succeed, I've seen it fail badly, and I've seen most of the arcs in between.

My conclusion is pretty simple: **the business knows its business, and tools shouldn't prescribe its process or its standards.** The people who understand your customers, your contracts and your risks should decide how work gets done. A tool should serve that decision.

That doesn't mean tools can't change how you work for the better. Some of the best ones sell a way of *thinking* that genuinely improves a process. (Reviewed, code-driven change is one I've championed myself.) The difference is who decided. When the business chooses a new way of working and buys a tool that carries it, the change has an owner, a reason and a plan. When the change arrives as a side effect of buying something for another reason, nobody owns it -- and the organization bends to the tool's opinions without ever agreeing to them.

So: **decide how you want to work, then buy tools that agree with you.** Never let a purchase make that decision for you. Business practices should reflect what the business needs, grow with it, and let the people doing the work work the way that *works*, not the way that looked good in a demo.

## Buy the innovation, not the percentage

Vendors sell two different things, and they're easy to confuse.

One is an idea: a better way to think about a problem, which you can understand, test against your own work and adopt deliberately. The other is a promise, usually a number: *80% faster*, *half the incidents*, *one pane of glass*. The number belongs to someone else's environment, measured on someone else's process. If you can't explain *why* a tool would make your work faster, in terms of how your people actually work, the percentage won't transfer.

Buy the innovation. Treat the percentage as marketing (because that's what it is).

## Evaluated in the meeting, paid for at the keyboard

There's a structural reason tools get bought for the wrong reasons, and it isn't bad judgment. Decision-makers live in meetings where the agenda is a deck of graphs and charts. So the parts of a tool that show well there (dashboards, live diagrams, health maps, trend lines) are what win the evaluation. That makes sense: it's the medium leaders work in.

The people who do the work live somewhere else. After the purchase, an engineer who needs to change one value, say from 19.2 to 19.5, clicks through an eight-step sequence in a web interface. The procedure documents engineers follow during a change used to be a list of commands with sample output; now they're 30 pages with two screenshots on each. Nothing is repeatable, because every action is a click, and the configuration lives in a proprietary database that only the vendor's own interface can read or change.

That's the *real* cost of a tool, and it never appears in the demo. It's paid every day, by the people who weren't in the room: in time, in errors, and in work that can't be automated, reviewed or handed to the next person.

## Opinion lock-in

This is also why leaving a tool costs far more than the license. Over a few years, a tool's opinions seep into everything: the procedures, the runbooks, the team structure, the words people use for their own work. When the contract changes or the vendor changes direction, you aren't just migrating data. You're unlearning a way of working you never chose, and rebuilding one you'd forgotten you had.

The protection is the same one I argue for elsewhere: [own the intent, rent the engine](/writing/nobody-types-ipv6/). Keep the description of how your business wants things done in a form you control (code, data you can export, standards written in your own words). Then tools carry out your opinions instead of replacing them, and the engine underneath can change without everyone's workflow changing with it.

## The five-year lease

Contracts make this worse, because they outlast the requirements they were signed against. A business signs a five-year term for a tool that fits well enough. Two years in, priorities have shifted, the market has moved, and the tool that was never *quite* right now needs real changes to keep up. The vendor understands, and offers customization services... at a price many times what you negotiated (sometimes ten times or more), because, they point out, *you* changed the terms.

And they're right about the terms. You were renting all along. You never owned the wallpaper or the stove, so when your needs change, the vendor takes them away and offers to install new ones for a new monthly fee.

That isn't the vendor failing the business. It's the business failing to honor its own requirements when it signed, and the most important requirement was always that the business would change. It just took two years to learn it.

## Rent what isn't your core

None of this is an argument against buying. Buying is often exactly right, for one big reason: most of what a company buys isn't its core competency. Renting a ticketing system, a monitoring platform or an identity service lets the business spend its talent and money on whatever actually makes it different.

The question is how much of a tool's opinion you can afford to accept, and that depends on how close it sits to what you sell.

- **Far from the flagship** (payroll, expenses, the office wiki): accept the vendor's opinions and adapt to them. Your way of doing expenses is not why customers choose you. (I hope.)
- **In the middle** (operations, delivery, support tooling): buy the engine, but keep the opinions that reflect how your business serves customers. This is where most of the trouble in this essay happens.
- **Close to the flagship:** the tooling has to be highly opinionated, and the opinions have to be *yours*. Whether you build it or buy it, the business must own how it works, because that *is* the product.

## Buy the interface, not just the tool

Whatever you buy, the most important feature isn't on the dashboard. It's the layer between the tool and your business: a way to connect it to your other systems, drive it from code, get your data out, and reshape it as your requirements change. Call it a shim, a manifold or an interface; without it, every change in your business becomes a change request to the vendor.

A tool with a strong interface can carry your opinions even when its defaults don't match them. A tool without one can only ever carry its own.

## Before you buy

- **Who will use this every day, and were they in the evaluation?** Ask for a demonstration of the most boring, most frequent task, not the dashboard.
- **What does changing one value take?** If the answer is a sequence of clicks, multiply it by every change for the next five years.
- **Can it be driven by code and reviewed like code?** A tool that can only be operated by hand can't be automated, audited or tested.
- **How close is this to what we sell?** The closer it is, the more of its opinions we need to own.
- **Can we get all of our data out, in a form we can use without the vendor?** If not, the vendor owns part of how your business works.
- **When our priorities change in two years, how do we change this tool, and what will it cost?** Get that answer before you sign, because afterward the vendor sets the price.
- **Are we buying an idea we understand, or a percentage we can't explain?**
- **Whose process is this?** If the honest answer is "the vendor's", decide on purpose whether you want it -- before you sign, not after.

Buying another company's opinions is dangerous. Buying them *deliberately*, with a plan, a clear statement of intent and a real understanding of how your whole business works, is how good companies rent everything they don't need to own. Tools are at their best when they make your way of working easier. They're at their most expensive when they quietly become it.
