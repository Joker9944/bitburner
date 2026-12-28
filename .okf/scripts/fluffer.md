---
type: Script
title: Fluffer
description: Brings a target to minimum security and maximum money so batching can start from a known state.
resource: src/bin/Fluffer.ts
tags: [controller, hacking, prep]
status: stable
generated: { by: claude/opus-5-5, at: '2026-12-27T14:54:26Z' }
verified: [{ by: 'human:joker9944', at: '2026-12-27T13:46:35Z' }, { by: 'human:joker9944', at: '2026-12-28T21:24:52Z' }]
sources:
  - id: fluffer
    resource: src/bin/Fluffer.ts
  - id: calculator
    resource: src/lib/FlufferCalculator.ts
---

# Overview

Implements [fluffing](/glossary/fluffing.md). Runs standalone or inside
[H4cker](/scripts/h4cker.md). Exits once the target is prepped.

# Usage

```
run bin/Fluffer.ts <target>
```

| Argument   | Default   | Meaning          |
| ---------- | --------- | ---------------- |
| `<target>` | `n00dles` | hostname to prep |

# Phases

| Phase  | Loops while        | Threads per round                                                    | Round length                    |
| ------ | ------------------ | -------------------------------------------------------------------- | ------------------------------- |
| Weaken | security > minimum | enough weaken to reach minimum, capped at the thread budget          | weaken time + 200 ms            |
| Grow   | money < maximum    | grow = 90 % of the budget, weaken = enough to cancel grow's security | max(grow, weaken time) + 200 ms |

The thread budget is all free RAM in weaken-sized slots, as the
[RAM manager](/scripts/ram-manager-daemon.md) reports it.[^fluffer]

# Side effects

- RAM client identifier `fluffer-<target>` on ports 1 and 2.
- Weaken reservations prefer `home`, and are pinned to `home` when it has more than one
  core, because thread counts are computed with home's cores.[^calculator]
- Releases all its reservations when done.
- Logs expected vs actual outcome per round. Toasts on thread mismatches.

[^fluffer]: `src/bin/Fluffer.ts`

[^calculator]: `src/lib/FlufferCalculator.ts`
