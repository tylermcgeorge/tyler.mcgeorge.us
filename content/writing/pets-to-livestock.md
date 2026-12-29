---
title: From pets to livestock
date: 2026-12-22
description: How I learned to stop nursing servers and start rebuilding them, for engineers and leaders who still run things the old, proven way. A server is a coincidence of hardware, software, opinions and data, and only the last two are worth keeping.
brief: "Many important systems are run like pets: built by hand, changed by hand for years, and understood by a few people who remember why. That works until something fails and nobody can say what the system really was. The fix isn't better backups, which bring the same pet back. It's keeping a system's settings and data apart from the machine, so the machine can be rebuilt in an afternoon. Leaders can see where they stand by asking how long a rebuild from nothing would take."
---
For more than twenty years, one server at home was my network's foundation. It answered name lookups (DNS), handed out addresses (DHCP), and was my way in from outside. It started life with a hosting control panel called ISPConfig. Over two decades it was upgraded from version to version, and at some point I removed ISPConfig.

Only partly, it turned out. Ten years after that, I found several of its old scheduled jobs still running. They had been failing quietly the whole time, and each failure had sent a message to a mailbox in a user directory that nobody read. Ten years of mail about a tool that wasn't there. (Somewhere, a very patient mailbox.)

That server was a pet. There's an old saying in infrastructure that you should treat servers like cattle, not pets: a pet has a name, you nurse it when it's sick, and you'd be lost without it; cattle are numbered and replaceable. I prefer *livestock*, for reasons I'll come back to. This is how I got from one to the other -- and it took me longer than I'd like to admit.

## The old way is proven

Unless you've only ever worked at the most modern of startups, you've met a pet (even if you started in this industry yesterday). If you still run systems by hand, I'm not here to tell you you're doing it wrong. The old way works. Skilled people keep critical systems running with it for decades. Being careful about change is rational when every change is an event and the person who knows the system is down the hall.

But the old way has costs that don't show up until something breaks, and by then they've been accumulating for years.

## Every pet has a personality

I've met many pets professionally, and every one had a personality its caretakers knew by heart.

There was the server you couldn't reboot without first stopping one particular application, or the shutdown would hang forever. Nobody had written that down; *everybody* knew it.

There was the custom startup script someone wrote twenty years earlier to change one kernel setting. Later kernel and firmware updates made the setting unnecessary, so the line was commented out. It couldn't be deleted, though: removing the script changed the order the others ran in, and the health check started failing. Leaving a dead line in place was easier than finding out why.

None of these were mistakes, *exactly*. Each was a reasonable response to a problem at the time. But each one made the server a little more unique, and a little harder to replace.

Pets shape their caretakers, too. I've worked with dedicated administrators who, given almost any job, would walk onto the data center floor, pull up the keyboard and screen at the rack, and do the work standing in front of the machine, when remote access or automation could have done it from a desk. Every login, every change and every test was slow and deliberate, and the jobs took longer for it.

That care was earned. When a system has no replacement, every change risks something you can't get back, and years of that work teach you to treat each machine as irreplaceable... because it is. What can look like an emotional attachment to a server is a sensible habit, learned from a career of tending things that couldn't be replaced. It's also why the habit can change: make the system replaceable, and the care can go somewhere more useful.

## Names outlive their reasons

Routers and firewalls were the clearest pets I knew. On networks I've worked on, the firewalls at the edge were often newer, interchangeable and numbered, like `site-fw-01`, while the ones at the very core had whimsical names that dated back to when everything was a pet.

Here's how that happens, from a network at a previous job. The names below are invented, but the story is true to type. A firewall is named `brillig` because it was put in to protect two servers called `tove` and `borogove`, after the creatures in *Jabberwocky*: "'Twas brillig, and the slithy toves… All mimsy were the borogoves." Those servers are long gone, replaced by `momerath`, which was virtualized as `core-app-01` and later became `app01`. The firewall has been a ship of Theseus too: its hardware replaced several times, its name and personality kept. Today `brillig` still carries a joke about servers nobody on the team has ever seen, and decoding it takes someone who knows both the poem and the history.

The deeper problem is what such a device treats as the truth. With a pet firewall, the source of truth for what it should be doing is whatever it's doing right now. That was the norm of its era, and it holds up until cleanup stops happening. Then the truth becomes "whatever it's doing is what it should be doing, except for the rule called `EXT-DMZ-12`, which was retired eight years ago and never removed."

I used to joke, "we'll clean it up later," because everyone knew we never would. Removing that rule safely means someone spending time proving nothing still depends on it. The longer it waits, the more that costs, because the people who remember why it's there move on and memories fade. The knowledge that explains the system lives in heads, and heads don't keep it.

## The domain controller nobody could rebuild

At one company I worked for, an Active Directory domain controller started to die. A domain controller is the server that signs people in and tells every computer who's who, so losing one is serious. This one was fifteen years old, and its hard drive was failing.

Building a replacement felt daunting: installing the operating system, joining it to the domain, promoting it to a domain controller. The hardest part was everything we'd changed on the old one over the years: tuning and settings applied one ticket at a time and barely documented. We didn't have the tools or the expertise to ask the old server for a list of everything that made it what it was.

So we held an emergency department meeting. One option was to take the server down and clone the good drive from its mirror, hoping that drive, from the same batch, didn't start failing during the copy. The other was to build a new server from scratch while someone combed through the ticket history for registry and configuration changes, as far back as our ticketing system went, knowing that still might not be the whole story.

We did both. The senior administrator moved as many of the server's roles as possible to another domain controller. The junior administrator started an offline clone of the disk. Desktop technicians started building a new domain controller, either to replace the dying one or to stand beside it as a spare. It cost almost the entire IT team two days, because of *one* drive. And those two days were triage, not a rebuild: they kept everything online, by moving the critical roles and functions to other servers while the clone ran. Rebuilding a domain controller properly, from scratch, with every past change found and reapplied, was still a job of one to two weeks.

Afterwards, the company invested in a real backup system: a way to bring a pet back faster. Nobody there was thinking in terms of pets and cattle yet. Ideas like that start at the few companies running enormous fleets of servers and take years to reach everyone else, and in the Midwest, where I was, it hadn't arrived. A backup system was the right answer to the question we knew how to ask. It's also where the old way's blind spot shows: **a backup brings the pet back; it doesn't make it livestock.** With good backups you can restore those fifteen years of undocumented changes faster, but you still can't rebuild them, explain them or check them.

## A server is a coincidence

Not long after that, I read a post on a community site. I no longer remember which, but I remember the claim. If you want to learn modern lifecycle management, it said, you should be able to build a domain controller from nothing with a network install, an answer file and a provisioning tool. An answer file is a list of every choice the installer would otherwise ask a person to make.

At first that wrinkled my forehead. A domain controller in an afternoon, when a proper rebuild had always meant a one-to-two-week odyssey? Only later did it wrinkle my brain, as it sank in.

It took me years to understand what that post was really saying, and I'll admit it: a server isn't a server. It's a coincidence of hardware, an operating system, applications, opinions and data.

I mean coincidence in its literal sense, not luck: things that coincide. A particular machine, a particular operating system version, particular applications, these opinions and this data, all meeting at one place and one moment in their lifecycles. Each has its own lifecycle, and the server is simply where they happen to overlap for now. The hardware, operating system and applications are replaceable. The opinions and data are what matter.

*Opinions* is my word, so it's worth a moment. Engineers already call a tool "opinionated" when it makes decisions for you about how things should be done; I use the word the same way in [Buying opinions](/writing/buying-opinions/). A server has opinions too: every decision about how it should behave. Its settings and tuning, the rules it enforces, which versions it runs, how it's deployed. Some came from the vendor; most were added by people, one change at a time, over years. *Data* is different: what the system holds and produces, such as records, files and mailboxes. Opinions say how the system behaves; data is what it keeps.

A pet is a server where all five are fused together, so losing the hardware means losing the opinions with it. Livestock is a server whose opinions and data are kept somewhere else, written down where they can be read, reviewed and reapplied. Then the rest can be rebuilt in an afternoon, on new hardware, on a virtual machine, or somewhere else entirely.

Here's the difference in miniature, using a kernel setting like the one in that old startup script.

**The old way.** Someone logs in to the server, adds a line to a settings file, and applies it:

```
$ ssh app01
$ sudo vi /etc/sysctl.d/99-tuning.conf     # add one line
$ sudo sysctl --system
```

The change exists only on that machine. If you're lucky, a ticket mentions it. Ten years later, nobody knows whether it's still needed, so nobody removes it.

**The new way.** The same opinion is a line in a file in a *repository*: a version-controlled store, kept with a tool such as git, that records every version of every file along with who changed it, why, and who approved it. The change is proposed for someone to review:

```diff
 # servers/app01.yaml
 kernel_settings:
+  net.ipv4.tcp_keepalive_time: 600   # app vendor requirement
```

The proposal records who asked for it, why, and who approved it, and automation applies it to the server, or to its replacement. When a later upgrade makes the setting unnecessary, removing it is another reviewed change, with its reason written down:

```diff
 kernel_settings:
-  net.ipv4.tcp_keepalive_time: 600   # app vendor requirement
```

Years later, anyone can ask the repository when that line arrived, why, and when it left. The answer is a search, not someone's memory.

You don't need to read the code to see the difference. The old change lives in the machine and in people's heads. The new one lives in a record that explains itself, and it survives the machine.

Yes, the new way takes more steps for one line. What those steps buy is quality assurance *before* anything happens, as a required step rather than an afterthought. Proposing a change and having someone approve it is the same idea as a method of procedure, the written plan for a change that approvers sign off before anyone touches production, only more streamlined. And it fixes that plan's weak spot. A traditional procedure is checked against what its author believes the device is doing, and its approver can only judge the author's assessment. A reviewed change is checked against the tracked opinions, the record of what the system is meant to be, and shows exactly what will change. The review isn't paperwork *around* the change; it's the first step *of* the change.

This also changes what a backup is for. A pet has to be backed up whole, because nobody can say which parts of it matter, and restoring it brings back everything: the tuning you need, and the cron job mailing a mailbox nobody reads. Livestock splits the job. The data still needs real backups; it's the one thing you can't rebuild. The opinions are already kept in the repository, every version of them, with the history, reasons and approvals behind each change. Everything else isn't backed up at all, because it's rebuilt, and every deployment rehearses that rebuild.

## Where it paid off

Containers were where I first saw the payoff for myself. A container image packages an application with the operating system pieces it needs. With Docker, the image is one layer; the configuration, the deployment settings and the data are kept separately and layered on top. Pin the image to an exact version, and the result is repeatable, not just today but years from now.

That's the separation the domain controller never had. Most of my homelab is built that way now: what each system should be lives in a repository, every change is reviewed before it's applied, and a system that breaks is rebuilt rather than repaired. [From pull request to production](/projects/pull-request-to-production/) shows one change going through that path.

## The last pet is how we work

I'd like to say I've let go of all of this. I haven't. (Not even close.) As a network engineer, handing a router or firewall over to an automation job still makes me uncomfortable. The approach I prefer doesn't type changes in one at a time: it loads the device's complete intended configuration and replaces whatever is there, in one step. That's the right design, because the device ends up exactly as written, with nothing left over from years of hand edits. It's also *unnerving*.

Logging in and making the change myself, with my own eyes and fingers, feels safe. I see every line go in and every response come back. The alternative is watching a progress indicator spin for two minutes and thirty-eight seconds, then reading one line: "successfully applied 1 of 1 changes." The idea of never logging in to a router again makes me genuinely emotional.

That's when I understood the administrators at the rack. Their attachment was never really to the machine. It was to a way of working that kept their own hands on it, and I have one of those too. The servers and routers were the first pets. The last ones are our habits: the login, the console, the change we watch ourselves make. Those are what we have to learn to let go of, and understanding why they felt safe is what makes letting go possible. What replaces the comfort of watching is knowing beforehand: the effect is shown and approved before anything runs, and it reaches one device before it reaches the rest.

## Livestock, not cattle

I say livestock on purpose. Cattle suggests a herd of identical animals, and an IT environment isn't one. Servers, storage systems and network switches are all livestock, but they're different animals, and each has its own requirements for care. What they share is that none of them is irreplaceable: each one's opinions and data are kept somewhere else, and each can be rebuilt.

It isn't all-or-nothing, either. My own homelab shows the same split: its core server and storage server still have personality names, while the virtualization hosts, and the virtual machines and containers that automation manages, are named by type and number. In the story above, `app01` is still a pet, and working toward being interchangeable. That's normal. The move from pets to livestock is a direction you travel, one system at a time, starting wherever a failure would hurt most.

## But not for my application

Almost everyone who hears this argument agrees, and then makes an exception: sure, but not for our finance system, our phone system, or the vendor application with a graphical installer and its settings buried in a database. I understand. When people make the case for livestock, their examples are usually containers and cloud services, and most of what you run is neither.

Networking has its own version. Its showcase for livestock is the spine-leaf fabric: a data center network built from two layers of switches, with every switch in the lower layer connected to every switch in the upper one. Those fabrics are usually new, built from scratch while vendor support and tooling for them are fresh and exciting, so they start life as livestock. Nobody starts with the firewall that has carried thirty years of rules from one platform to the next, its running configuration still the only record of what it should do. That's `brillig`, and it's exactly where writing the opinions down would matter most.

Here's the part that's easy to miss: **the important step isn't automation. It's writing the opinions down and tracking every change to them.** Automation is something you can build *once* the opinions are written down. It isn't the price of entry.

My own core host is an example. It isn't managed by automation: with a single site, it's the foundation everything else depends on, and there's nothing underneath it to automate it from. But its opinions are written down and tracked in the same repository that drives the rest of my homelab's automation: its network configuration, the packages it needs, its disk layout and its recovery playbook. When I plan a change that could hurt, I use those same opinions to rehearse it. The infrastructure builds a test virtual machine by following the same procedure I'd use to rebuild the real server, so each rehearsal tests the change and the rebuild at once.

The same works for the application you're thinking of. Most vendor installers have an unattended mode that reads its choices from an answer file, and most applications can export their settings. Write those down, with every setting you changed and why, and track them where changes are reviewed. Where an application can't be described that way, you've found a risk worth knowing about now, not in the middle of a failure: the vendor holds your opinions, not you. That's the trap I describe in [Buying opinions](/writing/buying-opinions/), and an application whose settings you can't export is where it bites hardest. The application you're sure can't be done is usually the one that will cost you two days when its drive fails. For the domain controller, an afternoon would have meant a scripted install, its settings in a tracked file, and promotion from that file. No containers required.

## If you still work the old way

You don't need a new platform to start. You need to move the opinions out of the machines.

- **Write down one system's opinions.** Every setting that makes it different from a fresh install. If you can't list them, that list is your first project.
- **Put that list where changes are reviewed.** A repository, where every change has a reason and a reviewer, is better than a wiki page nobody updates.
- **Rebuild something unimportant, on purpose.** From the written list, not from a clone. Whatever you had to fix by hand is what the list was missing.
- **Retire one "clean it up later."** Pick the oldest rule nobody dares remove, find out what depends on it, and remove it or record why it stays.

## For leaders

You don't need to know what DHCP is to see where your organization stands. Ask:

- **How long would it take to rebuild our most critical system from nothing?** Not restore it: rebuild it. Days or weeks means it's a pet.
- **Where do that system's opinions live?** In a repository someone reviews, or in the system itself and a few people's memories?
- **What is our oldest "we'll clean it up later"?** Its age tells you how much knowledge has already faded.
- **Which system do we believe can't be rebuilt, and why?** That list is where the next failure will hurt most, and where writing the opinions down pays off first.
- **Is our recovery plan a restore or a rebuild?** Backups are necessary. They aren't the same as being able to rebuild, and the next failed drive will show the difference.

A failing drive shouldn't cost a team two days. It doesn't, once the system is livestock.
