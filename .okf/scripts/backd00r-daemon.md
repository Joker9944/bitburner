---
type: Daemon
title: Backd00r daemon
description: Installs backdoors on rooted servers, faction servers first, by moving the player's terminal there.
resource: src/daemons/Backd00rDaemon.ts
tags: [daemon, backdoor, singularity]
status: stable
generated: { by: claude/opus-5-5, at: '2026-12-27T15:00:11Z' }
verified: [{ by: 'human:joker9944', at: '2026-12-27T14:19:36Z' }, { by: 'human:joker9944', at: '2026-12-28T21:24:52Z' }]
sources:
  - id: daemon
    resource: src/daemons/Backd00rDaemon.ts
  - id: enums
    resource: src/lib/enums.ts
---

# Overview

Requires the Singularity API. Considers every server except `home` that can carry a
backdoor. Repeats until all are backdoored, then exits. Sleeps 10 s whenever no server
that is rooted and within the hacking level is left without one.[^daemon]

# Order

1. Servers in `BackdoorPropertyServers` first: `CSEC`, `avmnite-02h`, `I.I.I.I`,
   `run4theh111z` (the faction invitation servers) and `w0r1d_d43m0n`.[^enums]
2. Within each group, lowest `requiredHackingSkill` first.

# Side effects

- Each backdoor walks the player's terminal from `home` to the target with
  `singularity.connect`, runs `installBackdoor`, then connects back to `home`. Anything
  the player is doing in the terminal at that moment is interrupted.
- Logs and toasts each installed backdoor.

[^daemon]: `src/daemons/Backd00rDaemon.ts`

[^enums]: `BackdoorPropertyServers` in `src/lib/enums.ts`
