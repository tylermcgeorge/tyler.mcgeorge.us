---
title: Letting an AI agent work on my infrastructure without letting it break anything
date: 2026-12-12
description: The guardrails I put around an AI coding agent in my homelab, why each one exists, and what they suggest for a company adopting agents.
brief: "AI agents are useful enough to give real work, and the controls that make that safe aren't new: their own identity, changes proposed for a person to approve, the same automated checks people go through, only the access they need, and written rules. Treat an agent like a capable new engineer with a badge, not like a magic tool, and start where your organization already reviews change."
---
For the past few months an AI coding agent has worked on my homelab and on this site. It writes the code that defines my servers and network, drafts these pages, fixes their styling, tracks down failed builds and proposes changes for me to approve. It's *genuinely* useful, and the question I care about isn't whether to use one. It's how to give an agent real responsibility without betting the environment on it never making a mistake.

My answer turned out to be pretty unexciting: the agent gets the same controls I'd give a capable new engineer in their first week. None of them are specific to AI.

## How I got here

None of this was in place on day one. My first request was small: I opened an existing project and asked the agent why a particular bug was happening. It answered, offered to fix it, and within minutes had worked through the remaining bugs too (in files I hadn't even opened).

That was impressive, and it was also the first warning. Changes were happening faster than I was following them, and if I wasn't careful, some would be changes I hadn't asked for. So I moved the work onto separate branches, where I could at least see what changed. Those changes still carried my name, though. After the first day, I asked the agent itself how to put more control around it (a little like asking the new hire to write their own access policy). Its own account and signing key, and the propose-and-review workflow below, followed naturally.

The next lesson was about memory. At first, everything the agent needed to know lived inside one working session. Sessions fill up, and a summary handed to a fresh one carries only so much, so I kept running out of room and repeating myself. Moving the plans *out* of the sessions changed that. Ideas, priorities and work in progress now live in an issue tracker and a project board, where any session -- or any person -- can pick them up. The session stopped being the roadmap. The last piece was the agent's own notes between sessions, which became the final guardrail below.

Each guardrail started as a small surprise like these.

## The guardrails

**Its own identity.** The agent has its own account, separate from mine, and puts its own digital signature on every change it makes. Everything it does is attributed to it; its access can be revoked without touching mine; and the history shows at a glance which changes a person wrote and which an agent proposed.

**It proposes; a person approves.** The agent submits each change as a *pull request*: a proposal that shows exactly what would change, for someone else to review before it's applied. It asks me to review each one, and it never applies its own, even when it could. Review is where judgment lives: whether a change is *right* for the system, not just whether it works. That stays with a person.

**The same checks as everyone else.** Every change, mine or the agent's, goes through a *pipeline*: automated checks that build and test it before it goes anywhere. The agent can't run those builds on my own computer, so it can't claim something works because "it worked there", and it waits for the pipeline to pass before it asks for review. If the checks are good enough to trust for people, they're the right checks for an agent.

**Read-only by default.** The agent can look at my servers and network equipment to diagnose a problem, but it changes them only through code that goes through review. Seeing is cheap and safe; changing goes through the front door.

**Written rules for what's sensitive.** The agent works from written instructions: what may never appear in public (internal addresses, credentials, personal details); how to organize its work; when to ask before acting. Rules that live in someone's head don't apply to an agent... and writing them down turned out to improve them for people too.

**Memory you can audit.** What the agent remembers between sessions is plain text kept under version control (the same change history used for code), so I can read it, correct it and see when it changed. An agent's assumptions are part of the system, and they belong under version control like everything else.

## What it's good at

The obvious wins are speed and stamina: drafting, refactoring, chasing a failing build, writing up what changed and why. The less obvious win is consistency. An agent follows a written process *every* time, including the tedious steps people skip at the end of a long day (the steps that, by then, start to feel optional).

## Where it went wrong, and why that was fine

It does make mistakes. In one session it added to a change I had already approved and applied, which quietly brought back a workspace I had cleaned up. In another it told me an update to this site was live when the update had actually failed: it had checked that the old text was gone rather than that the new text was there, and the old text was stored in a form its check didn't recognize. (Confidently wrong is a very human failure mode, as it turns out.)

Neither mistake reached anything that mattered, because each landed in a place built to catch it: a review, a pipeline, a person checking the result. The fix both times was a better check, written into the agent's instructions -- not less trust. That's the same way a good team improves after an incident, and it's the point. Guardrails aren't there because the agent is bad. They're there because every engineer, human or not, eventually makes the mistake you didn't plan for.

## What my job became

The way I work changed as fast as the tooling did. I started with "fix this one thing". Then it was "I want to do X; how should I do it?", followed by walking the agent through the answer one step at a time. Now it feels more like being a product director or a development manager: I hand the agent a task from the issue tracker, and when its proposal is ready, I review it and we discuss the result.

The more of this I do, the less I hold the fine details in my head, and the more I watch the architecture: how the pieces we're building fit together. The agent is a very capable junior engineer. It can produce mature-*looking* code quickly, but left to itself it drifts into design sprawl and inefficient patterns, each change reasonable on its own and the whole growing harder to follow. So in one project I've written down code hygiene and architecture rules that every change has to meet. Rules like that matter more now than ever. My job has become keeping the architecture clean and the documentation honest. Getting the most from an agent takes different skills from knowing the languages and tools; I think it puts everyone who uses one in the role of software architect and development manager, whether they asked for the promotion or not.

## What this suggests for a company

- **Treat an agent as a team member with a badge, not as a tool with a license.** Give it an identity, scope its access, and make its work attributable.
- **Use the controls you already have.** Change review, automated checks, minimum necessary access and written standards already govern people. Agents fit inside them; they don't need a separate rulebook.
- **Start where change is already reviewed.** Teams that already manage systems as reviewed code, where every change is a proposal someone approves, can adopt agents with almost no new risk. Teams that change production by hand should fix that first, for people as much as for agents.
- **Make the cost visible.** Agents spend time and usage; AI services bill by how much text they process. Measure them as you would any other resource, and favor focused work over wandering.

## For the people who sign off

If you're the person deciding whether your organization lets agents near its infrastructure, the guardrails above answer four questions you'll be asked.

- **Risk.** The risk is set less by the model than by what it can touch. An agent that can only propose changes for review has a worst case of a rejected proposal, not an outage. Two risks *are* new with AI: an agent can be misled by instructions hidden in something it reads (a web page, a ticket, a log), and it can state something false with complete confidence, as mine did when it reported a failed update as live. The answers are the same: limit what it can reach, treat what it reads as information rather than orders, and verify its claims the way you'd verify anyone's.
- **Compliance.** Separation of duties, change approval and audit trails already exist for people. An agent with its own identity, whose every change is a reviewed proposal, produces exactly the evidence auditors already ask for. The new decision is about data: what the agent may see, and which outside service processes it.
- **Cost.** AI services bill by use, so cost scales with how much work -- and how much wandering -- you allow. The larger cost is often review: every proposal still needs a person's time. Budget for the reviewers, not just the subscription.
- **Rollout.** Start with one team that already works through reviewed code. Give the agent read access and the ability to propose, nothing more. Widen its scope as its track record builds, the way you would a new hire's, and write down each mistake's fix as a rule.

The agent isn't trustworthy because it's clever. The system is trustworthy because every change is visible, reviewed and reversible -- and that was true before the agent arrived.
