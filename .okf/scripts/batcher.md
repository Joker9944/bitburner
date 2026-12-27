---
type: Script
title: Batcher
description: Runs HGW batches against a prepped target forever, sizing each batch to the available RAM.
resource: src/bin/Batcher.ts
tags: [controller, hacking, batching]
status: stable
generated: { by: claude/opus-5-5, at: '2026-12-27T14:03:29Z' }
verified: [{ by: 'human:joker9944', at: '2026-12-27T13:46:35Z' }, { by: 'human:joker9944', at: '2026-12-27T14:05:52Z' }]
sources:
  - id: batcher
    resource: src/bin/Batcher.ts
  - id: calculator
    resource: src/lib/HGWFormulasCalculator.ts
---

# Overview

Implements the batching half of the [batch lifecycle](/architecture/batch-lifecycle.md).
Expects a prepped target (see [Fluffer](/scripts/fluffer.md)) and warns when it drifts.

# Usage

```
run bin/Batcher.ts <target> [--max-hack-percentage 0.3] [--hack-percentage-suggestion 0.2]
```

| Argument                       | Default   | Meaning                                                                                                                                |
| ------------------------------ | --------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| `<target>`                     | `n00dles` | hostname to batch                                                                                                                      |
| `--max-hack-percentage`        | `0.3`     | upper bound for the share of max money taken per batch (0–1). Replaced by the [bounds broadcast](/glossary/bounds.md) on every refresh |
| `--hack-percentage-suggestion` | `0.2`     | starting point for the hack-percentage search (0–1)                                                                                    |

# Loop

| Step                 | What                                                                                                                                                                       |
| -------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Refresh (every 60 s) | read `maxHackPercentage` from bounds, thread budget = `min(free RAM in weaken slots, threads needed at max %)`, search the hack % that fits the budget, renew reservations |
| Size                 | thread counts for the current hack % from [HGW formulas](/modules/hgw-formulas.md)[^calculator]                                                                            |
| Renew if needed      | when calculated ≠ reserved threads outside a refresh                                                                                                                       |
| Launch               | weaken, grow, hack workers on their reservations, all at once                                                                                                              |
| Wait                 | `max(hack, grow, weaken time) + 200 ms`                                                                                                                                    |
| Check                | warn on money below 99 % / 50 % of max and on security above minimum                                                                                                       |

# Reservations

| Operation    | Affinity                                                       |
| ------------ | -------------------------------------------------------------- |
| weaken, grow | prefer `home`, pinned to `home` when it has more than one core |
| hack         | avoid `home`                                                   |

Reservation length is the batch duration, or 60 s plus the batch duration when a batch
is shorter than the refresh period, so reservations outlive the refresh cycle.[^batcher]

# Side effects

- RAM client identifier `batcher-<target>`.
- Never releases its reservations. They expire after their timeout once Batcher dies.
- Logs calculated vs started vs reserved threads per batch. Toasts on mismatches and drift.

[^batcher]: `src/bin/Batcher.ts`

[^calculator]: `src/lib/HGWFormulasCalculator.ts`
