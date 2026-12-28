---
type: Module
title: HGW formulas
description: Thread-count and timing calculations for fluffing and batching, based on the Formulas API.
resource: src/lib/formulas/
tags: [library, formulas, hacking]
status: stable
generated: { by: claude/opus-5-5, at: '2026-12-27T15:04:46Z' }
verified:
  [
    { by: 'human:joker9944', at: '2026-12-27T13:46:35Z' },
    { by: 'human:joker9944', at: '2026-12-27T14:19:36Z' },
    { by: 'human:joker9944', at: '2026-12-28T21:24:52Z' },
  ]
sources:
  - id: thread-counts
    resource: src/lib/formulas/findBatcherThreadCounts.ts
  - id: hack-percentage
    resource: src/lib/formulas/findBatcherHackingPercentage.ts
  - id: hgw-calculator
    resource: src/lib/HGWFormulasCalculator.ts
  - id: fluffer-calculator
    resource: src/lib/FlufferCalculator.ts
  - id: server-value
    resource: src/lib/calculateServerValue.ts
  - id: exp-cost
    resource: src/lib/formulas/findExpCost.ts
---

# Overview

Requires `Formulas.exe`.

# Cores

Cores make each grow and weaken thread stronger (`weakenAnalyze(1, cores)`,
`growThreads(…, cores)`). They do not change any operation's duration. All calculations
here use `home`'s core count, so a grow or weaken thread that runs elsewhere does less than
planned and the target drifts away from minimum security and maximum money.

Workaround in place: weaken and grow reservations are pinned to `home` whenever it has more
than one core, so the planned thread strength holds. The cost is that every batch must fit
into `home`'s RAM.

# Thread counts for one batch

`findBatcherThreadCounts(hackPercentage)`, for a target assumed at max money:[^thread-counts]

| Operation | Threads                                                                                            |
| --------- | -------------------------------------------------------------------------------------------------- |
| hack      | `ceil(hackPercentage / hackAnalyze(target))`. Throws when `hackAnalyze` is 0 (target not hackable) |
| grow      | `formulas.growThreads` from the predicted post-hack state back to max money                        |
| weaken    | `ceil((current drift + hack security + grow security) / weakenAnalyze(1, cores))`                  |

Security per thread is hard-coded: hack 0.002, grow 0.004 (`Security` enum).

# Hack percentage for a thread budget

`findBatcherHackingPercentage(budget, suggestion)` searches the largest hack percentage
whose batch fits the budget: step down by 1 % from the suggestion until it fits, step up
by 1 % until it no longer fits, then step down by 0.01 % for precision. Result is floored
to 4 decimals. The search never goes below one hack thread's share; when even that batch
exceeds the budget, it throws and the controller ends.[^hack-percentage]

# HGWFormulasCalculator

Batcher's stateful wrapper around the two functions above.[^hgw-calculator]

- Caches thread counts per hack percentage, and reuses the last result as the next
  search's starting point (last result + 0.1, capped at the max).
- Clamps results to `maxHackPercentage`.
- Derived values: money, hack exp and threads per second, and the batch duration
  `max(hack, grow, weaken time) + 200 ms`.
- `update()` re-reads player, home and target and clears all caches. Batcher calls it
  after every batch.

# FlufferCalculator

Fluffer's simpler counterpart: weaken threads to reach minimum security, weaken time, the
slower of grow and weaken time, and whether home has extra cores.[^fluffer-calculator]

# Server value

`calculateServerValue(calculator)` ranks targets for [`crawl`](/scripts/crawl.md):
`(money/s + hack exp/s × 40) / threads per batch`, each term weightable. The factor 40
(`MoneyValue.exp`) converts experience into money-equivalent.[^server-value]

# Exp cost

`findExpCost(level)` estimates the total hacking experience needed to reach a level,
including player and BitNode multipliers.[^exp-cost]

[^thread-counts]: `src/lib/formulas/findBatcherThreadCounts.ts`

[^hack-percentage]: `src/lib/formulas/findBatcherHackingPercentage.ts`

[^hgw-calculator]: `src/lib/HGWFormulasCalculator.ts`

[^fluffer-calculator]: `src/lib/FlufferCalculator.ts`

[^server-value]: `src/lib/calculateServerValue.ts`

[^exp-cost]: `src/lib/formulas/findExpCost.ts`
