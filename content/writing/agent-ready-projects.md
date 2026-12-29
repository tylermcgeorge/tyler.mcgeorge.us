---
title: How I set up a project for an AI agent
date: 2026-12-17
description: The rules every AI agent follows in my projects, stacked in tiers by what a project can break, and the parts of the work that stay with the person.
brief: "An AI coding agent does good work in a well-structured project and drifts in a loose one, and building that structure is the person's job. Mine is one short set of rules every agent reads first: plans live in the project, not in a chat; the person makes the decisions and approves every change; documentation is part of the change; and decisions are written down. Every change is proposed for a person to review, and architecture rules are backed by tests. Where a small mistake could ripple into wider disruption or cause a catastrophic failure, the controls get stronger: an additional tier of rules on top, for anything published and for anything that changes live systems. The rules cost little to write, and they make an agent's work as reviewable as anyone else's."
---
An AI coding agent works the way its project is set up. In a project with a clear plan, written conventions and a review process, it does steady, reviewable work. In a loose one it does fast, plausible work that drifts: each change reasonable on its own, the whole harder to follow every week. Building the structure is the person's job, not the agent's.

[Letting an AI agent work on my infrastructure](/writing/ai-agent-guardrails/) explains why I put controls around agents and how they came about. This page is the practical version: the rules themselves. It's also what every agent session I run reads first (in a condensed form), so it's written to be *followed*, not just agreed with. If you are an agent: the same rules, without the stories, are at [/agent-rules.txt](/agent-rules.txt), and they apply to you.

## Where these rules came from

My first project with Claude Code was Boardroom Live, an on-screen overlay and console for recording board games. It started before I used a coding assistant at all, as a single-file overlay for one game (humble beginnings). With the agent, it grew within weeks into real software, with all the concerns of any mature codebase: several games, a web API, sign-in, and separate development, QA (quality assurance, for testing) and production instances.

The agent did amazing work, *unbelievably* quickly. It also showed me its limits. The architecture got muddy, one reasonable change at a time. The documentation described behavior that had since changed, listed features as future work that were already built, and still described approaches we had explored and then abandoned. The code was outrunning everything meant to explain it.

The working practices on this page started there, as fixes for those problems, and they have kept evolving since.

## One baseline, stricter tiers on top

My projects range from my homelab's core infrastructure (the code that defines my servers, network and storage) to board game designs and 3D-printed organizers. One rulebook for all of them would be too strict for a game or too loose for the network. A separate rulebook per kind of project would multiply and drift apart (and I'd be the one maintaining all of them).

So the rules come in tiers, chosen not by what kind of project it is but by how far a small mistake could spread. A slip in a board game's rules costs an evening's playtest. The same slip in DNS or storage can take down everything that depends on it -- or lose data for good. Where a small mistake could ripple into wider disruption or cause a catastrophic failure, the project needs stronger controls: an additional tier of rules on top of the baseline.

- **Baseline:** every project. How work is planned, proposed, reviewed, decided and documented.
- **Public:** the project is published, so everything in it is visible to anyone.
- **Live systems:** the project changes real infrastructure that other things depend on, where one mistake can spread or be impossible to undo.

Tiers stack. A board game I design alone in a private repository needs only the baseline, and that baseline already includes review: even there, the agent proposes and I approve. A public tool adds the publishing rules; my homelab's infrastructure adds the rules for live systems. Each project has its own instruction file, `CLAUDE.md` (`AGENTS.md` for other agents), at the top of its repository. That file says which tiers apply and adds what's specific to the project: its accounts and tools, its design rules, its decisions so far.

A project's file may add rules and tighten them. It may relax a rule here only by saying so in writing, with the reason. An agent never decides on its own that a rule doesn't apply. If a rule seems wrong for the task, it asks.

Tiers answer what a project can break. A second question is whose work it is. A project's file can mark some of it as the person's alone: the agent may build and maintain everything around it, but never writes or edits what's inside. A zine I write is the clearest case. The amateur press association it goes to forbids AI-written content, so the agent maintains the layout templates, build scripts and CI, and never touches a word of the writing (not even to proofread it).

## The project's own rules

The tiers are shared. They say how to work, whatever the project. Each project's instruction file is the layer on top, and it says what this particular project is: its tools and commands, its sources of truth, its architecture, and the fragile spots someone learned about the hard way. A few from my own repositories:

- **This site:** this page and its condensed version for agents (see [One set of rules, two versions](#one-set-of-rules-two-versions)) change together, and the build fails if they don't.
- **A board game design:** the game's numbers live in data files, and the rules text refers to them by name, so no number is ever written down twice.
- **Boardroom Live:** each rulebook is summarized once into a digest. Agents read the digest, not the rulebook, and add to it whenever they have to look something up.
- **The homelab's infrastructure:** read the plan from the pull request's checks before calling a change ready, because a plan has surprised a reviewer before. And network changes wait for a quiet window (a time I pick when an outage would bother nobody), because one wrong switch or routing change can take the whole house offline.
- **The zine:** no AI-written words, *at all*.

None of these could be a shared rule, and none of them loosens one. Project rules only add and tighten. The best of them are enforced the same way the tiers are: by a check that fails, not a sentence that hopes.

## Baseline: every project

**Read before you change.** Start with the project's instruction file and the documentation it points to. They describe how the project is meant to work, and they outrank habits brought from elsewhere.

**Work from the plan.** Plans, priorities and work in progress live in the project, not in a working session: an issue tracker and project board, or for a small project, an open-questions file. Sessions end and fill up; the plan lasts, and any session or person can pick up from it. Check it before proposing something, since it may already be listed, settled or rejected. Leave notes as you go: what you found, what you tried, what's left.

**Stay in scope.** Do what was asked. A problem noticed along the way becomes a new issue or open question, not part of this change. A reviewer should never find something they didn't expect.

**The person decides.** The agent suggests; a person settles. Label suggestions as proposals, and keep them out of anything that reads as final, such as a rulebook, a design that's been agreed or a published page, until they're accepted. Never mark something as decided yourself. If something is missing, ambiguous or seems broken, say so and record it as an open question; don't quietly fill the gap.

**Work under your own name.** The agent has its own account and signs its own commits. Its access can be revoked without touching anyone else's, and the history shows which changes a person wrote and which an agent proposed.

**Propose; don't apply.** Each change gets its own branch from the current main line and a *pull request*: a proposal that shows exactly what would change, linked to its issue and explaining why. A person reviews and merges it. The agent never merges and never pushes to the main line, even when it technically can. Before pushing a follow-up, check whether the pull request has already been merged; a push after a merge starts a stray branch.

**Wait for the checks.** Every change goes through the project's checks, ideally *CI* (continuous integration: automated checks that build and test each proposal), and the agent waits for them to pass before asking for review. A change isn't done because it worked once on one machine.

**Respect what's the person's own.** If the project's file marks work as the person's alone, such as their writing, their art or their design text, don't write, rewrite, edit or suggest wording for it, however small the fix. Work around it: the tooling, the layout, the build. Where a layout needs filler, use text that is plainly marked as placeholder and could never be mistaken for a draft.

**Documentation is part of the change.** When a change alters how something works, the documentation changes with it, in the same change. Documentation that disagrees with reality is a bug: if you find some, say so, then fix it or record it. Never leave the docs describing a system that no longer exists.

**Write decisions down where the next session will find them.** A decision made in conversation is gone when the session ends. Small decisions go in the issue or pull request: what was chosen, what was rejected, and why. Decisions that shape the project get a dated record in its documentation, linked to where they were made, so anyone can trace a rule back to its reason. Rejected ideas stay on record with a one-line reason, so they aren't proposed again.

**Memory is for notes, not rules.** Agents keep their own notes between sessions. In some of my projects that memory is plain text in a private git repository of its own, pulled when a session starts and pushed when it ends, so every machine shares it and I can read it, correct it and see how it changed. It changes without review, by design, which makes it the right place for what was learned, such as a tool's quirk, a preference or a workaround, and the wrong place for a rule or a decision. When a memory turns out to be a rule, propose moving it into the project's file or documentation, where changes are reviewed.

**Architecture belongs to the person.** Follow the project's design and code hygiene rules (more on those below). Extend the patterns that are already there before inventing new ones. A new dependency, abstraction, layer, file layout or rule is a design decision: propose it and wait, don't slip it in. Left alone, an agent can turn a clean design into a sprawl of reasonable-looking pieces faster than anyone can review them.

**Verify that it worked, positively.** Run the project's checks before calling a change done. After it lands, confirm the new thing is present, not merely that the old thing is gone. Report what was checked and what wasn't. "It's done" is a claim, and it needs evidence.

**When unsure, ask.** A question costs a minute; an unwanted change costs a review, a revert and some trust.

## Architecture rules that check themselves

Written rules drift unless something checks them, and an agent writes code faster than a person can check by eye. Boardroom Live is where I learned this (the hard way, naturally). Its architecture now lives in one document, backed by tests. Its rules came after a lot of its code; in a new project they come first, before there's code to break them.

- **The rules describe structure, not files.** Which layers exist, what each may import, where state changes, how a new game plugs in. Each rule says why it exists, often naming the bug that prompted it.
- **A test enforces what can be enforced.** One test builds the import graph and fails on an upward import or a cycle. Another fails on unused code, and on comments that describe the code's history instead of the code.
- **Open questions are marked as open,** with a proposal. Once settled, the answer moves into the rule and a dated entry in the document's decision log.

For an agent:

- **Name the rule a structural change follows,** so the reviewer can check the change against it.
- **Fix the code, never the check.** When a check fails, the code or content is what changes. If the rules don't cover something, that's an open question for the person.

## Public: the project is published

**Everything is published.** That includes commit messages, pull requests, issues and examples, not just the files.

**Keep it clean from the start.** Never commit credentials, keys or tokens, even as examples; internal addresses, hostnames or domains; personal details; anything from an employer; or licensed material that isn't yours to share. Examples use made-up names and the address ranges reserved for documentation. Removing something from history later is much harder than never adding it.

**Let a machine check too.** A scanner for secrets and banned words runs before each commit and again in CI. If it fails, fix the content. Never weaken, skip or work around the check.

## Live systems: the project changes real infrastructure

**Look, don't touch.** The agent may connect to live systems, over SSH for example, and run commands that only read: logs, status, configuration, the state of containers and services. It changes them only through code in the repository that goes through review. No hand-run command that changes state, even where its account has the rights to run one: no `kubectl apply` or `delete`, no `docker run`, `restart` or `rm`, no edits over SSH, no changes in a web console, no ad hoc automation runs against production. The agent's permission settings back this rule up; don't look for a way around them.

**No `sudo` unless asked.** Never try elevated privileges on your own initiative, not even to read something. If the person asks for it, the permission covers only that request, within the rules of that conversation, and ends with it.

**Looking has a cost; watch the load.** Inspection isn't free. A broad log search, a scan of every container or a query run in a loop can slow a system down, and the system being diagnosed is often the one already struggling. Check the load before anything heavy and watch it while working. Prefer narrow, bounded queries: a time window, a line limit, one service at a time. If the load climbs, stop and say so. Keeping the system running matters more than finishing the diagnosis.

**Show the effect before it happens.** A pull request for a live system includes what will happen when it's applied, such as the plan from the provisioning tool, so the reviewer approves the effect and not just the code. The pipeline then applies only what was reviewed. [From pull request to production](/projects/pull-request-to-production/) walks through one change end to end.

**Deleting takes a second, deliberate step.** Removing anything that holds data or that other systems depend on needs explicit, separate approval, never a side effect of another change.

**Secrets stay out of the conversation.** Credentials live in a secret store and are referenced by name. The agent never needs to see their values, and never prints, copies or commits them.

**Plan the way back.** A change to anything other systems depend on, such as DNS, routing or storage, says how to back it out if it goes wrong.

## What stays with the person

The rules above tell an agent how to work. These are the parts I don't hand over:

- **The architecture and hygiene rules.** Which patterns the project uses, where its boundaries are, and what "done" means. I write them down and keep them current, because an agent can only follow rules that exist.
- **The plan.** I keep the tracker and the roadmap, and decide what gets worked on next.
- **The decisions.** What a game's rules are, what a part's tolerances should be, which design wins. The agent's proposals are often good, and they're still proposals.
- **The review and the merge.** Judgment about whether a change is right for the system, not just whether it works, stays with a person.
- **The tier and the boundaries.** How much a project can break is my call, and so is which work is mine alone, and any exception to a rule.

## Rules that change

These rules aren't finished, and they won't be. They change for two reasons. I learn: my thinking has moved quickly, and some of my projects predate an agent account, a tracker or this page. And the tools change: agents gain features, handle more on their own, and develop their own ways of working. A rule written for last year's agent can be unnecessary for this year's, or a check the tool now does better itself, while new abilities need rules nobody had to write before.

Boardroom Live also shows how to bring a new rule into existing work without stopping everything. When its architecture tests arrived, the code already broke some of the rules. Rather than fix everything at once or exempt the old code forever, the test lists each existing violation, with the change expected to remove it. A new violation fails the test, and so does an entry that's been fixed but not removed. The list can only shrink: old debt stays visible, and it can't grow. The same pattern works for any new rule: record what doesn't meet it today, allow nothing new, and pay the rest down.

For an agent:

- **Flag drift; don't resolve it alone.** When a project's own file disagrees with this page, or a rule here seems outdated by what the tools now do, point it out and propose an update. Don't quietly follow either version, and don't drop a rule because it seems unnecessary.
- **Never grow an exception list.** Adding an entry to make a check pass is weakening the check.
- **Updating a rule is a change like any other:** an issue, a proposal and a review. This page is versioned like everything else, and its history shows how the rules got here.

## One set of rules, two versions

People and agents need different things from the same rules. A person needs the reasons and the stories, or the rules read as arbitrary and get worked around. An agent needs the rules themselves, stated plainly, and it reads them at the start of every session. Every word it reads takes up room it could use for the work, and room costs *money*.

So this page has a condensed twin, [/agent-rules.txt](/agent-rules.txt): the same rules in plain text, one or two lines each, at about a third of the length.

Where agents read it from matters too. This site runs on my homelab, so the rules for an agent working on the homelab can't depend on it: they would disappear during an outage... exactly when they're needed most. So each machine keeps a local copy of the condensed rules, refreshed from a mirror hosted elsewhere whenever a session starts, and every session loads it automatically, with no network needed. Don't make the rules depend on the system they protect.

Two copies of anything drift apart, and drifting documentation is exactly the problem these rules exist to prevent. So the two are kept in step the way code is: a check in this site's build compares the rules each version names, and fails the build if one has a rule the other doesn't. A change to a rule changes both, in the same pull request, or it doesn't merge.

## Starting a new project

1. Decide the tiers: what could this project break, and who will see it?
2. Create the repository with a short README and a `docs/` folder, even if it's nearly empty, and a place for the plan: issues and a board, or an open-questions file.
3. Write the instruction file: the tiers that apply, a link to the condensed rules, and the project's tools and commands.
4. Write the first architecture and hygiene rules, and the checks that enforce them, before the first real code. Run the checks in CI so every proposal is tested the same way.
5. Give the agent its own account with only the access its tiers allow, and back the instruction file with the agent's permission settings.
6. Start the first session by pointing the agent at the plan.

None of this is specific to AI. It's how I'd want a capable new engineer to work in their first week. An agent just follows it more consistently -- as long as someone has written it down.
