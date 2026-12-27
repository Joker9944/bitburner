---
type: Terminal Command
title: infiltrations
description: Lists infiltration locations filtered by difficulty and sorted by reward.
resource: src/commands/infiltrations.ts
tags: [command, infiltration]
status: stable
generated: { by: claude/opus-5-5, at: '2026-12-27T14:08:51Z' }
verified: [{ by: 'human:joker9944', at: '2026-12-27T14:19:36Z' }]
sources:
  - id: infiltrations
    resource: src/commands/infiltrations.ts
---

# Overview

```
run commands/infiltrations.ts [--difficulty medium] [--sort rep] [--limit 5]
```

| Flag           | Default  | Values                                                                       |
| -------------- | -------- | ---------------------------------------------------------------------------- |
| `--difficulty` | `medium` | `easy`, `medium`, `hard`: only locations below that level. `impossible`: all |
| `--sort`       | `rep`    | `rep` (trade rep), `soa` (Shadows of Anarchy rep), `money`, `difficulty`     |
| `--limit`      | `5`      | how many locations to print                                                  |

Per location: city and name, difficulty and clearance level, and the three rewards.[^infiltrations]

[^infiltrations]: `src/commands/infiltrations.ts`
