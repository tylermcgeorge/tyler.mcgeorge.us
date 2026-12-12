---
title: Letting an AI agent work on my infrastructure without letting it break anything
date: 2026-12-12
description: The guardrails I put around an AI coding agent in my homelab, why each one exists, and what they suggest for a company adopting agents.
brief: "AI agents are useful enough to give real work, and the controls that make that safe aren't new: a separate identity, changes proposed as pull requests, the same pipeline people use, least privilege, and written rules. Treat an agent like a capable new engineer with a badge, not like a magic tool, and start where your organization already reviews change."
---
For the past few months an AI coding agent has worked on my homelab and on this site. It writes Terraform and Ansible, drafts these pages, fixes CSS, chases build failures and opens pull requests. It is genuinely useful, and the question I care about isn't whether to use one. It's how to give an agent real responsibility without betting the environment on it never making a mistake.

My answer turned out to be unexciting: the agent gets the same controls I'd give a capable new engineer on their first week. None of them are specific to AI.

## The guardrails

**Its own identity.** The agent has its own account, separate from mine, and signs every commit with its own key. Everything it does is attributed to it, its access can be revoked without touching mine, and the history shows at a glance which changes a person wrote and which an agent proposed.

**It proposes; a person merges.** The agent opens pull requests and asks me to review them. It never merges, even when it could. Review is where judgment lives: whether a change is right for the system, not just whether it works. That stays with a person.

**The same pipeline as everyone else.** The agent can't run the build on my workstation, so it can't claim something works because it worked locally. Every change goes through the same CI that checks mine, and the agent waits for that pipeline to pass before it asks for review. If the checks are good enough to trust for people, they're the right checks for an agent.

**Read-only by default.** The agent can look at hosts to diagnose a problem, but it changes them only through code that goes through review. Seeing is cheap and safe; changing goes through the front door.

**Written rules for what's sensitive.** The agent works from written instructions: what may never appear in public, such as internal addresses, credentials and personal details; how to name branches; when to ask before acting. Rules that live in someone's head don't apply to an agent, and writing them down turned out to improve them for people too.

**Memory you can audit.** What the agent remembers between sessions is plain text in a Git repository, so I can read it, correct it and see when it changed. An agent's assumptions are part of the system, and they belong under version control like everything else.

## What it's good at

The obvious wins are speed and stamina: drafting, refactoring, chasing a failing build, writing up what changed and why. The less obvious win is consistency. An agent follows a written process every time, including the tedious steps people skip at the end of a long day.

## Where it went wrong, and why that was fine

It does make mistakes. In one session it pushed a follow-up to a pull request I had already merged, which quietly recreated a deleted branch. In another it reported a deploy as live when the deploy had actually failed: it had checked for the absence of the old text rather than the presence of the new, and the build tool had encoded the old text differently.

Neither mistake reached anything that mattered, because each landed in a place built to catch it: a review, a pipeline, a person checking the result. The fix both times was a better check, written into the agent's instructions, not less trust. That is the same way a good team improves after an incident, and it's the point. Guardrails aren't there because the agent is bad. They're there because every engineer, human or not, eventually makes the mistake you didn't plan for.

## What this suggests for a company

- **Treat an agent as a team member with a badge, not as a tool with a license.** Give it an identity, scope its access, and make its work attributable.
- **Use the controls you already have.** Change review, CI, least privilege and written standards already govern people. Agents fit inside them; they don't need a separate rulebook.
- **Start where change is already reviewed.** Teams that work through pull requests, such as infrastructure as code or GitOps provisioning, can adopt agents with almost no new risk. Teams that change production by hand should fix that first, for people as much as for agents.
- **Make the cost visible.** Agents spend time and tokens. Measure them as you would any other resource, and favour focused work over wandering.

The agent isn't trustworthy because it's clever. The system is trustworthy because every change is visible, reviewed and reversible, and that was true before the agent arrived.
