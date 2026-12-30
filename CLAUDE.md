# Working on tyler.mcgeorge.us

Tyler McGeorge's personal site (Hugo) and resume (Typst). This repository is
public and mirrored to GitHub: everything in it, including commit messages,
pull requests and issues, is published.

## The rules

The shared agent rules load at the start of every session, from a local copy
that the user-level `~/.claude/CLAUDE.md` imports and a session-start hook
refreshes from the GitHub mirror. If they haven't loaded, read
https://raw.githubusercontent.com/tylermcgeorge/tyler.mcgeorge.us/main/static/agent-rules.txt
(the full version, with reasons, is
https://tyler.mcgeorge.us/writing/agent-ready-projects/). This repository
follows the **baseline** and **public** tiers. This file adds what's specific
to it. Where this file disagrees with those rules, point out the difference
and propose an update.

## Public content

Never commit, or write into a pull request or issue:

- IP addresses, internal hostnames or domains from the homelab;
- credentials of any kind;
- Tyler's phone number, or anything about Tyler's family beyond what the site
  already says;
- anything from Tyler's employer that the site doesn't already say publicly.

The only public email address is the one already on the site.

## Writing

Essays and summaries are written with Claude: the ideas, opinions and
experience are Tyler's, the drafting is Claude's (see `content/writing/_index.md`).

- **Never invent experience, facts or detail.** If a draft needs something
  Tyler hasn't said, ask. A plausible guess published under Tyler's name is a
  false claim.
- **Resume and career claims come only from Tyler.** Don't add, strengthen or
  generalize one. Their boundaries are kept privately, outside this
  repository; when unsure, ask.
- **Write for executives, keep depth for engineers.** Explain each technical
  term in a few words the first time it appears, keep each essay's `brief`
  free of jargon, and end with what a leader should ask or decide.
- **Essays for engineers.** An essay written for individual contributors sets
  `audience: engineers` in its front matter, which labels it "For engineers".
  It opens with a short note saying who it's for, and needs no `brief` or
  leaders' section. Every other essay is written for leaders.
- **American spelling.** Check new prose for -ise, -our, -lled and "maths".

## This repository

- **CI is the only build.** Hugo and Typst don't run on the workstation, so
  wait for the pull request's run to pass before asking for review. A run that
  fails downloading Hugo or Typst, or resolving a host, is the runner's
  problem: rerun it.
- **Validate data files locally.** After editing `data/*.yaml`, parse it
  (`python3 -c "import yaml,sys; yaml.safe_load(open(sys.argv[1]))" FILE`).
  Quote any value that contains ": ".
- **The agent rules have two versions.** `content/writing/agent-ready-projects.md`
  and `static/agent-rules.txt` state the same rules and change together, in the
  same pull request. `scripts/check-agent-rules.sh` runs in CI and fails if they
  name different rules.
- **A check guards what's published.** `scripts/check-public.sh` runs in CI
  on every pull request. It fails on a private-range IPv4 address in any file,
  on text matching the denylist in files or in the new commits (author,
  committer, message), and on any commit email outside the public ones it
  lists. The denylist and its allowlist are the `SITE_CONTENT_DENYLIST` and
  `SITE_CONTENT_ALLOWLIST` secrets, which only Tyler changes; never print or
  guess their contents. Fix the content, never the check.
- **The web server's configuration** is in the homelab's apps repository, not
  here.
- **"About this site" says what the site records and loads.** Change
  `content/about-this-site.md` in the same change as anything that alters it:
  the nginx log format or retention (in the apps repository), analytics, or a
  new third-party resource such as fonts.
- **Licenses:** writing is CC BY 4.0, code and `static/agent-rules.txt` are
  MIT (`LICENSE`), the game designs are all rights reserved. New third-party
  files go in the README's table with their license.

## How changes land

- Work as `claude-agent`: its identity is in `.claude/settings.local.json`
  (ignored by git). Commits are signed (`git commit -S`) and staged by path.
- One branch per change from current `origin/main`. Open the pull request
  without a reviewer (`gt pr create`), and request Tyler's review
  (`gt pr edit N --add-reviewer tyler`) only after its CI run has passed: a
  review request sends an email, so it should mean the change is ready. No
  @mentions anywhere.
- Never merge. Tyler often merges within minutes of CI passing, so check that
  a pull request hasn't merged in the same command as any push to its branch.
  If it has, branch fresh from `origin/main`.
- After a merge, confirm the `main` run passed and published, then check the
  live site for visible new text (within about a minute). Don't grep for
  markup or for the absence of old text: the minifier rewrites both.

## Memory

Claude's memory for this repository is a git repository of its own, synced by
session hooks. It's for what was learned and for context that can't be public.
Rules belong in this file, where changes are reviewed.
