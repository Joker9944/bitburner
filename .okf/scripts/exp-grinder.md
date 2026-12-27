---
type: Script
title: ExpGrinder
description: Weakens one target forever with as many threads as RAM allows, purely to farm hacking experience.
resource: src/bin/ExpGrinder.ts
tags: [controller, experience]
status: stable
generated: { by: claude/opus-5-5, at: '2026-12-27T15:03:58Z' }
verified: [{ by: 'human:joker9944', at: '2026-12-27T14:19:36Z' }]
sources:
  - id: grinder
    resource: src/bin/ExpGrinder.ts
---

# Overview

Weaken gives hacking experience even when the target is already at minimum security, so
repeated weaken rounds are a pure experience farm.[^grinder]

# Usage

```
run bin/ExpGrinder.ts [<target>] [--max-threads 10000]
```

| Argument        | Default      | Meaning                               |
| --------------- | ------------ | ------------------------------------- |
| `<target>`      | `foodnstuff` | hostname to weaken                    |
| `--max-threads` | `10000`      | upper bound for the threads per round |

# Loop

| Step                 | What                                                                                      |
| -------------------- | ----------------------------------------------------------------------------------------- |
| Refresh (every 60 s) | budget = `min(free RAM in weaken slots, --max-threads)`, reserve that many weaken threads |
| Launch               | weaken workers on the reservation                                                         |
| Wait                 | weaken time + 200 ms, so the round's workers have exited                                  |

Reservations use the same affinity and duration rules as [Batcher](/scripts/batcher.md):
prefer `home`, pinned there when it has more than one core. RAM client identifier
`exp-grinder-<target>`.

[^grinder]: `src/bin/ExpGrinder.ts`
