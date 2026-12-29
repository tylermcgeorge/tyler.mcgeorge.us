---
title: Fewer hands on the family calendar
date: 2026-12-16
description: A family calendar knows where the kids will be, who has a doctor's appointment, and when the house is empty. How I built ours to keep that data in as few hands as possible, what we said no to, and what it taught me about privacy for any organization.
brief: "Every app a family adds is another company holding its data, and more companies means more breaches, not just bigger ones. We built our kitchen calendar ourselves to keep that data in as few hands as possible, said no to smart speakers and commercial family displays, and found that the hardest parts were the same as at work: tools that don't keep the privacy promises you assume, shared screens, and who is allowed to change what. Making the right thing fun did more for adoption than any rule."
---
There's a touchscreen in our kitchen that knows where everyone in the family will be this week. It shows school events, doctor's appointments, practices, who's making dinner, and when the house will be empty. It's the most useful thing I've built for my family, and (not by coincidence) the most sensitive.

That combination is the problem every modern family faces. The tools that would make life easier all want the same thing: your family's data.

## Every app wants the calendar

Count the companies that know something about a family's week. The school has an app. Each sport has an app. The doctor's office has a portal. The smart display on the counter has an account, and the speaker next to it is *listening*. Each one is reasonable on its own. Together, they mean the schedule of where your children will be, and when, is held by a dozen companies you've never evaluated.

Breaches aren't the only risk. For many of those companies, the data is the business. A free app or a cheap smart display pays for itself by learning about you: to target you with ads, to decide what you're shown, or to sell what it knows to someone else. A family's calendar is *unusually* revealing. It says where the children will be, when the house is empty, and who is seeing which doctor.

And the trade is getting harder to refuse. More and more, convenience comes only with an account, an app and a data-sharing agreement nobody reads. Schools require their apps, appliances stop working without their cloud service, and saying no often means doing without. Most families (mine included) end up choosing which trades to make, not whether to make any.

## The engineer and the parent

My kids' sports leagues organize practices, games and team messages on online platforms. The engineer in me reads the sign-up form and sees what a breach would expose: a child's name, where they'll be and when, the names of the adults they trust, and (if you take the platform up on its offer) a photo.

The parent in me wants my kids to have a childhood with their friends. Schedule changes, team news and get-togethers all go through that platform. Refusing to sign up means being out of the loop, and my kids missing out.

And what would I say to the other parents? I don't have the time or the platform to explain personal data governance from the sidelines, and I doubt I could do it without sounding like a lunatic. That's the trade at its sharpest: there's no option that is both private and part of the team.

So we sign up, and we give the platform as little as it needs: no photos, and first names only where we can. We'd leave out our RSVPs too, if the coaches didn't need them all in one place. Then we cross our fingers that the company takes security seriously, while the realist in me repeats that a breach is a question of *when*, not *if*. What we don't hand over can't leak.

## Count the hands

What worries me isn't whether one of those companies will have a breach. It's *how often* I'll be caught up in one. Every company that holds your data is another chance for it to leak, and the chances add up. Ten companies mean roughly ten times the exposure, and the smallest, newest one usually has the weakest security. (It's not a lottery you want to keep winning.)

So my rule is fewer hands, chosen *deliberately*. That isn't the same as no hands. Our calendars live in Google today. We use Android phones, and Google is even our internet provider, so we already trust Google with a great deal, mostly without thinking about it. I'd rather make that trust a deliberate choice. A company of Google's size has a security team bigger than most startups, and it has more to lose from a breach than a niche gadget maker does. Concentrating our data there is a trade-off, not a purity test.

*Data sovereignty* (keeping control of where your data lives and who can see it) is a spectrum. Our kitchen screen keeps the processing and the display at home, and shows only what the family needs. Moving the calendars themselves off Google is the next step, and I intend to take it. Until then, I'd rather be honest about where we are than claim more control than we have.

## What we said no to

We started out wanting one of the commercial family calendar displays. They're well designed, and they solve a real problem. But each one is another account, another company holding the family's schedule, and usually another subscription. Instead, I [built what fits how our family works](/writing/buying-opinions/) on Home Assistant, the open-source home automation platform I already run at home.

We also don't have a smart speaker in the house. A device that is always listening, in the room where the family talks most, sends data to a company by design. No privacy setting changes what the device is for.

## A shared screen is a public screen

A screen in the kitchen isn't private. Guests, sitters and the kids' friends all walk past it. That changes what it should show.

Google lets you mark a calendar event as private, and I assumed our display would respect that. It didn't. The integration that brings the calendars into Home Assistant quietly drops the private flag. A private appointment would have shown up in the kitchen with its full title. We fixed it in the display itself: it hides untitled and "busy" events, and anything we mark with a lock symbol.

The lesson is one I've seen at work many times: a tool's privacy setting is a promise, and you have to check that every tool in the chain keeps it. The weakest link decides what leaks.

## Least privilege, at kid height

The shopping list used to be editable from the kitchen screen. The kids found that out quickly. Among the groceries we found "111111111111", "pet cat" and "farts". On the kitchen screen it's now read-only, and grown-ups edit it from their phones. It'll stay that way until the screen can tell who is using it.

The parent views of the lunch and chores pages sit behind a PIN. *Least privilege*, the security principle that everyone gets only the access they need, turns out to apply at home too. The difference is that at home you learn it from the shopping list, not an audit finding... which is, honestly, the better way to learn it.

## Make the right thing fun

Every school morning used to start with the same question: what do you want for lunch? We'd ask repeatedly and get no real answers, partly because the kids didn't know what we actually had.

Now the kitchen screen shows a lunch menu we fill in with what's in the house. The kids pick their own lunch, with pictures, and a small receipt printer prints their choice on a slip of paper. It's fun, so they do it, and we don't have to ask.

Once we had the printer, it was easy to add more: silly fake receipts, names printed as big bubble-letter banners, and math practice sheets. None of that was in the plan. It's *why* the screen gets used.

This is the part that applies most directly to work. People don't adopt a tool because it's required. They adopt it because it's easier, or more fun, than the way they did it before. Rules didn't get us lunch answers; a receipt printer did.

## Building it with Claude

What I started with was a partly working copy of a commercial display's look, running on a different platform. It showed a calendar, and not much else. Everything since, from the lunch menu and printer to the chores, night mode and the privacy filtering, I built with Claude as my coding partner.

I worked the same way I describe in [how I let an AI agent work on my infrastructure](/writing/ai-agent-guardrails/). Every change is a pull request I review, and an automated check confirms the configuration is valid before anything goes live. New features go on a test copy of the dashboard before they reach the kitchen. Claude takes a backup before larger changes and asks before installing anything. The ideas and the privacy rules are mine; Claude made it possible to build them in weeks rather than years.

## What it means beyond the kitchen

Every lesson from the kitchen applies to an organization's data:

- **How many companies hold this data, does each one need it, and what are they using it for?** Exposure grows with every one you add, and some of them profit from it.
- **Which ones are we trusting without having decided to?** The vendors we already depend on deserve the most deliberate choice, not the least.
- **Do our tools actually keep the privacy promises we assume?** Check every link in the chain; the weakest one decides what leaks.
- **Who can see the shared screens?** Lobby displays, operations-center walls and meeting-room calendars are all kitchens.
- **Is the right way the easy way?** If following the process isn't easier than skipping it, people will skip it.

Fewer hands, chosen deliberately, and a reason to use the system that isn't "because you have to". That works in a kitchen, and it works in a company.
