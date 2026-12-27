---
type: Process
title: Batch lifecycle
description: What happens to one target from H4cker start to the endless batching loop.
tags: [architecture, hacking, batching]
status: stable
generated: { by: claude/opus-5-5, at: '2026-12-27T14:03:29Z' }
verified: [{ by: 'human:joker9944', at: '2026-12-27T13:46:35Z' }, { by: 'human:joker9944', at: '2026-12-27T14:05:52Z' }]
sources:
  - id: h4cker
    resource: src/bin/H4cker.ts
  - id: fluffer
    resource: src/bin/Fluffer.ts
  - id: batcher
    resource: src/bin/Batcher.ts
  - id: running
    resource: src/lib/runningHackingScripts.ts
---

# Overview

One [H4cker](/scripts/h4cker.md) process owns one target. It runs
[Fluffer](/scripts/fluffer.md) and then [Batcher](/scripts/batcher.md) in its own
process (their `main` functions are imported, not `exec`ed).[^h4cker]

# Steps

1. **Decide.** If the target's security is above minimum or its money below maximum,
   fluff first. Otherwise go straight to batching.[^h4cker]
2. **Wait for leftovers.** Fluffer and Batcher both start by waiting until no
   [launchpad](/scripts/launchpad.md) worker anywhere still targets this server.[^running]
3. **Fluff security.** Repeat: reserve weaken threads, launch, sleep for weaken time,
   re-read the server, until security is at minimum.[^fluffer]
4. **Fluff money.** Repeat: reserve 90 % of the thread budget as grow plus the weaken
   needed to cancel its security, launch, sleep for the slower of grow and weaken,
   until money is at maximum. Then release all reservations.[^fluffer]
5. **Batch forever.** Each iteration launches one [HGW batch](/glossary/hgw-batch.md)
   with all three operations started at the same moment, sleeps until the slowest
   lands, then checks for money and security drift.[^batcher]

# Refresh cycle (Batcher)

Every 60 s, and on the first iteration, Batcher re-reads its
[bounds](/glossary/bounds.md), recomputes the thread budget and the hack percentage that
fits it, and renews its [reservations](/glossary/reservation.md). Between refreshes it
renews only when the calculated thread total no longer matches what is reserved.

[^h4cker]: `src/bin/H4cker.ts`

[^running]: `src/lib/runningHackingScripts.ts`

[^fluffer]: `src/bin/Fluffer.ts`

[^batcher]: `src/bin/Batcher.ts`
