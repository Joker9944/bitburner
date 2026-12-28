---
type: Script
title: ExpGrinder
description: Weakens one target forever with as many threads as fit, purely to farm hacking experience.
resource: src/bin/ExpGrinder.ts
tags: [controller, experience]
status: stable
generated: { by: claude/opus-5-5, at: '2026-12-28T21:13:02Z' }
verified: [{ by: 'human:joker9944', at: '2026-12-27T14:19:36Z' }, { by: 'human:joker9944', at: '2026-12-28T21:24:52Z' }]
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

| Argument        | Default      | Meaning                       |
| --------------- | ------------ | ----------------------------- |
| `<target>`      | `foodnstuff` | hostname to weaken            |
| `--max-threads` | `10000`      | threads to claim, if they fit |

# Loop

Once at start, it claims its RAM from the
[hardware manager](/scripts/hardware-manager-daemon.md) as requester
`exp-grinder-<target>`, claim id `weaken`:

1. Wait for a slot, then `fill` `--max-threads` weaken threads, servers with the fewest
   cores first. Cores don't raise experience, so every thread counts the same.
2. If they don't fit, `fill` again with as many as did. If none did, exit.
3. Claim with a duration of weaken time + 10 s. Exit when the claim is rejected.

Then every round:

| Step   | What                                                                           |
| ------ | ------------------------------------------------------------------------------ |
| Launch | weaken workers per placement; a mismatch with the claimed threads is a warning |
| Wait   | weaken time + 200 ms, so the round's workers have exited                       |
| Renew  | renew the claim; exit on `revoked`, carry on for `valid` and `changed`         |

[^grinder]: `src/bin/ExpGrinder.ts`
