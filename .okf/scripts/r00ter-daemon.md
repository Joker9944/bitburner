---
type: Daemon
title: R00ter daemon
description: Roots every server as soon as hacking level and port breakers allow, and copies the launchpad workers onto it.
resource: src/daemons/R00terDaemon.ts
tags: [daemon, rooting]
status: stable
generated: { by: claude/opus-5-5, at: '2026-12-27T14:08:51Z' }
verified: [{ by: 'human:joker9944', at: '2026-12-27T14:19:36Z' }]
sources:
  - id: daemon
    resource: src/daemons/R00terDaemon.ts
---

# Overview

Walks the whole network once at start and keeps rooting until every server has admin
rights, then logs and toasts `Rooted all servers` and exits.[^daemon]

# Loop

Every 10 s while nothing is rootable, otherwise immediately again:

1. Candidates: servers without root whose `requiredHackingSkill` is at or below the
   hacking level.
2. Rootable: candidates needing no more open ports than the number of
   [port breakers](/glossary/port-breaker.md) on the daemon's host.
3. For each rootable server: run every owned port breaker, `nuke`, then `scp` the
   [launchpad workers](/scripts/launchpad.md) onto it.
4. Warns once per change in how many candidates are blocked only by missing port breakers.

Newly rooted servers become lendable on the next request to the
[RAM manager](/scripts/ram-manager-daemon.md), which rescans rooted servers per request.

[^daemon]: `src/daemons/R00terDaemon.ts`
