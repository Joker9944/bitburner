---
type: Glossary Term
title: Bounds
description: The global limits every controller reads from the CnC broadcast.
tags: [glossary, cnc]
status: stable
generated: { by: claude/opus-5-5, at: '2026-12-27T14:54:26Z' }
verified: [{ by: 'human:joker9944', at: '2026-12-27T13:46:35Z' }, { by: 'human:joker9944', at: '2026-12-28T21:24:52Z' }]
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

[^bounds]: `src/daemons/cnc/Bounds.ts`
