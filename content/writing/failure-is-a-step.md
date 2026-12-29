---
title: Failure is a step, not a verdict
date: 2026-12-13
description: Engineers use "failure" to describe what a system did; most people hear a judgment about who did it. Why a success story without failure is hollow, and what leaders should do when someone says "it failed".
brief: "The word failure means different things to engineers and to everyone else, and that gap makes failures harder to talk about. A success that has never met a failure isn't proven, only untested. Mistakes are normal; repeating the same one is not. Leaders decide, by how they react to the word, whether their teams tell them what went wrong."
---
I use the word *failure* a lot: failed, failing, failure (it's a good word; it does a lot of work). I've learned that people don't always hear it the way I mean it.

A few years ago I described a pilot as a "failed pilot" and a product as a "failed product". Later I got feedback to watch my tone. Listeners had taken it as me disparaging the pilot, the product and, by extension, the people behind them. I hadn't meant that at all. That was when I realized I was using the word differently from how it was being received. I believe clear communication is part of the job, so I took the feedback to heart and looked for other words. I still struggle with it, because I *genuinely* see failure as part of the path to success.

## Two meanings of one word

To an engineer, failure is a neutral, technical word. We design for *failure modes*, draw *failure domains*, test *failover*. A link fails, a disk fails, a power supply fails, and the question is never whose fault it was but what happens *next*. The word describes what a system did.

In most of business, the same word is a judgment, and usually a judgment about a person. "The project failed" sounds like "someone failed", and nobody wants to be standing next to that (least of all in a meeting with their manager's manager).

When those two meanings meet in a meeting, an engineer reporting a fact sounds like someone assigning blame, and a leader hearing blame reacts to it. Both are acting in good faith, and the conversation still goes wrong.

## Softer words

After that feedback, I went looking for gentler words... and I overcorrected. These days I hear myself say things like "it didn't go anywhere" or "it didn't meet expectations, so they went another way". They're pleasantries. They keep the room comfortable, but they're closer to political positioning than to honest engineering -- and they bury the one thing worth keeping: what we learned.

I'd rather be upfront. A failure is an obstacle to navigate, and sometimes the right way around it is to shelve the idea or throw it out entirely. That's still progress, because the failure brought new information we didn't have before, and that information is invaluable. Softening the word makes it easier to skip the learning, and the learning is the whole point.

The best answer I've found isn't a softer word but a more specific one: describe what happened. "The pilot ended without meeting its goal." "The failover didn't take over when the link dropped." Neither judges anyone, and neither hides anything.

So I'll keep saying *failure*. Not often, and not carelessly, but on purpose, because it's how I think about getting to success. When you hear me say something failed, I'm not passing a verdict. I'm pointing at the step we just took.

## Nothing works until it's failed

Here's the belief underneath my use of the word: any story of success that never mentions failure is a hollow success.

If something worked the first time, that isn't proof it was done perfectly. It means the failure scenario hasn't yet interfered with the success criteria. Engineers know this as untested failover: a backup that has never been switched to isn't a backup; it's a hope. (A sincere hope, maybe, but still a hope.) A plan that has never met a failure is the same. It might be excellent. You just don't know yet.

That's why I'd rather hear how something failed and recovered than hear that it never failed at all. The failure is where you learn what the design actually does.

## My own

I've spent much of my career being asked for designs that can't fail. I've always tried my best, and I've tried to keep "keep it simple" at the center of the work. But a few times the lure of something new (or of "what if?") got the better of me. I designed a failover plan or a redundant connection in a way that was cleverer than it needed to be, and it caused ongoing problems for the teams who had to operate it after me. Those designs worked, in the sense that they did what I intended. They also failed, in the sense that *matters*: they made other people's work harder for a long time.

What I took from them is the reason I still argue for simple designs, sometimes more firmly than people expect. A design is judged by how it behaves on its worst day and by how easy it is for someone else to run, not by how impressive it looked on the whiteboard.

I haven't stopped asking "what if?", though. I've just moved where I ask it. My [homelab](/homelab/) is where I have the freedom and the equipment to try a new pattern end to end, and to fail on purpose: pull the cable, stop the server, break the thing that's supposed to take over, and see what really happens. When something fails there, the only person it costs is me, and what I learn comes with me to the next design. That's the [failure planning](/projects/anycast-dns/) I'd want behind any design I hand to someone else.

## "Fail fast" isn't the whole of it

For a while my status in our company's chat tool read "Fail fast to learn fast". I removed it when I discovered it was showing up as a notice in every conversation I was part of. That was a small failure of its own, and I learned from it quickly. (Fast, even.)

The slogan is right about one thing: finding out early is far cheaper than finding out late. But it's easy to hear it as permission to skip the thinking. The point was never to fail quickly. The point is to *learn* quickly, and that only happens if someone stops to ask what the failure taught.

## The same mistake twice

Mistakes are normal, and we can always change our minds when new information arrives. When an engineer I lead makes a mistake, my first question is "how can we learn from this?", not "who did this?". That's the right question almost every time.

There is a line, though. When someone makes the same mistake again and again, it stops being a step on the path and becomes *the* path. As a technical lead I'm not anyone's manager, but at that point I do raise it with theirs. Making a mistake is fine. Learning from it is the point. Repeating it indefinitely isn't failure in the useful sense; it's the absence of learning.

## Talking about failure when it counts

The same goes for hiring. I want candidates to talk about their failures when the story shows how they overcame them or what they learned. A failure with no lesson attached is just bad luck or bad timing, and I don't need to dwell on that. A failure with a lesson is the best evidence of judgment a candidate can give, because it shows they know what their designs do on a bad day.

## What leaders decide

Every leader eventually hears "it failed". What happens next teaches the team more than any value statement on a wall.

If the word is punished, people stop using it. Failures don't stop happening; they stop being *reported*, until they're too big to hide. If the word is treated as a fact to learn from, teams bring problems forward while they're still small and cheap.

Some questions worth asking:

- **When someone says "it failed", what's my first question?** "What happened, and what did we learn?" gets the next report. "Who?" doesn't.
- **Do our success stories include what went wrong?** If every report is green, either nothing has been tested or something is being left out.
- **Have we tested the failure, or only the success?** Especially for anything we've promised won't fail.
- **Are we seeing the same failure twice?** That's the one worth worrying about.
- **Are we rewarding clever designs or simple ones?** The cost of clever usually lands on someone else, later.
