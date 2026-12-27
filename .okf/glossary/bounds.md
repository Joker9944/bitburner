---
type: Glossary Term
title: Bounds
description: The global limits every controller reads from the CnC broadcast.
tags: [glossary, cnc]
status: stable
generated: { by: claude/opus-5-5, at: '2026-12-27T13:40:00Z' }
verified: [{ by: 'human:joker9944', at: '2026-12-27T13:46:35Z' }]
sources:
  - id: bounds
    resource: src/daemons/cnc/Bounds.ts
---

# Definition

Global limits held by the [CnC broadcaster daemon](/scripts/cnc-broadcaster-daemon.md),
changed with the [`cnc`](/scripts/cnc.md) command.[^bounds]

| Field               | Default | Read by | Meaning                                                      |
| ------------------- | ------- | ------- | ------------------------------------------------------------ |
| `maxHackPercentage` | 0.3     | Batcher | upper bound for the share of max money taken per batch (0–1) |
| `maxThreads`        | 500     | Fluffer | upper bound for threads per fluffing round                   |

`maxThreads` dates from when Fluffer and Batcher shared one codebase. Batcher has since
derived its own thread budget and no longer reads it.

[^bounds]: `src/daemons/cnc/Bounds.ts`
