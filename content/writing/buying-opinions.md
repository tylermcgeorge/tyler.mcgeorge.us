---
title: You're not buying software. You're buying opinions.
date: 2026-12-13
description: Every tool encodes someone's decisions about how work should be done. Why the business should make those decisions, and what to look for before you buy.
brief: "Every tool arrives with opinions about how your people should work. The good ones sell a way of thinking you've chosen; the bad ones replace your process without anyone deciding to. Decide how you want to work, then buy tools that agree. And evaluate them where the work happens, not where the charts are: the cost of a tool is paid by the people clicking through it every day."
---
Every tool you buy arrives with opinions. It has decided how a change should be requested, what a standard configuration looks like, which steps need approval and which data matters. Engineers have names for this, such as opinionated software and golden paths, and in the right place it's a gift: someone else has already made a hundred small decisions well.

But those decisions are now running your business. That's the part that's easy to miss in an evaluation, and expensive to discover afterward.

## The business knows its business

I've worked in many organizations where the tool that was bought conflicted directly with how the business actually worked. Successful adoption meant changing how entire departments, sometimes the whole business, worked day to day. I've seen that succeed, I've seen it fail badly, and I've seen most of the arcs in between.

My conclusion is simple: **the business knows its business, and tools shouldn't prescribe its process or its standards.** The people who understand your customers, your contracts and your risks should decide how work gets done. A tool should serve that decision.

That doesn't mean tools can't change how you work for the better. Some of the best ones sell a way of thinking that genuinely improves a process. Reviewed, code-driven change is one I've championed myself. The difference is who decided. When the business chooses a new way of working and buys a tool that carries it, the change has an owner, a reason and a plan. When the change arrives as a side effect of buying something for another reason, nobody owns it, and the organization bends to the tool's opinions without ever agreeing to them.

So: **decide how you want to work, then buy tools that agree with you.** Never let a purchase make that decision for you.

## Buy the innovation, not the percentage

Vendors sell two different things, and they're easy to confuse.

One is an idea: a better way to think about a problem, which you can understand, test against your own work and adopt deliberately. The other is a promise, usually a number: *80% faster*, *half the incidents*, *one pane of glass*. The number belongs to someone else's environment, measured on someone else's process. If you can't explain *why* a tool would make your work faster, in terms of how your people actually work, the percentage won't transfer.

Buy the innovation. Treat the percentage as marketing.

## Evaluated in the meeting, paid for at the keyboard

There's a structural reason tools get bought for the wrong reasons, and it isn't bad judgment. Decision-makers live in meetings where the agenda is a deck of graphs and charts. So the parts of a tool that show well there, such as dashboards, live diagrams, health maps and trend lines, are what wins the evaluation. That makes sense: it's the medium leaders work in.

The people who do the work live somewhere else. After the purchase, an engineer who needs to change one value, say from 19.2 to 19.5, clicks through an eight-step sequence in a web interface. The procedure documents engineers follow during a change used to be a list of commands with sample output; now they're 30 pages with two screenshots on each. Nothing is repeatable, because every action is a click, and the configuration lives in a proprietary database that only the vendor's own interface can read or change.

That's the real cost of a tool, and it never appears in the demo. It's paid every day, by the people who weren't in the room, in time, in errors, and in work that can't be automated, reviewed or handed to the next person.

## Opinion lock-in

This is also why leaving a tool costs far more than the license. Over a few years, a tool's opinions seep into everything: the procedures, the runbooks, the team structure, the words people use for their own work. When the contract changes or the vendor changes direction, you aren't just migrating data. You're unlearning a way of working you never chose, and rebuilding one you'd forgotten you had.

The protection is the same one I argue for elsewhere: [own the intent, rent the engine](/writing/nobody-types-ipv6/). Keep the description of how your business wants things done in a form you control, such as code, data you can export, and standards written in your own words. Then tools carry out your opinions instead of replacing them, and the engine underneath can change without everyone's workflow changing with it.

## The five-year lease

Contracts make this worse, because they outlast the requirements they were signed against. A business signs a five-year term for a tool that fits well enough. Two years in, priorities have shifted, the market has moved, and the tool that was never quite right now needs real changes to keep up. The vendor understands, and offers customization services, at a price many times what you negotiated, sometimes ten times or more, because, they point out, *you* changed the terms.

And they're right about the terms. You were renting all along. You never owned the wallpaper or the stove, so when your needs change, the vendor takes them away and offers to install new ones for a new monthly fee.

That isn't the vendor failing the business. It's the business failing to honor its own requirements when it signed, and the most important requirement was always that the business would change. It just took two years to learn it.

## Before you buy

- **Who will use this every day, and were they in the evaluation?** Ask for a demonstration of the most boring, most frequent task, not the dashboard.
- **What does changing one value take?** If the answer is a sequence of clicks, multiply it by every change for the next five years.
- **Can it be driven by code and reviewed like code?** A tool that can only be operated by hand can't be automated, audited or tested.
- **Can we get all of our data out, in a form we can use without the vendor?** If not, the vendor owns part of how your business works.
- **When our priorities change in two years, how do we change this tool, and what will it cost?** Get that answer before you sign, because afterward the vendor sets the price.
- **Are we buying an idea we understand, or a percentage we can't explain?**
- **Whose process is this?** If the honest answer is "the vendor's", decide on purpose whether you want it, before you sign, not after.

Tools are at their best when they make your way of working easier. They're at their most expensive when they quietly become it.
