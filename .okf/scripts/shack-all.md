---
type: Terminal Command
title: shack-all
description: Starts an H4cker for every rooted money server that has no controller yet.
resource: src/commands/shack-all.ts
tags: [command, hacking]
status: stable
generated: { by: claude/opus-5-5, at: '2026-12-27T14:56:27Z' }
verified: [{ by: 'human:joker9944', at: '2026-12-27T13:46:35Z' }, { by: 'human:joker9944', at: '2026-12-28T21:24:52Z' }]
sources:
  - id: shack-all
    resource: src/commands/shack-all.ts
---

# Overview

```
run commands/shack-all.ts
```

Selects servers that are rooted and within the hacking level, have `moneyMax > 0` and
`serverGrowth > 1`, and are not
already the argument of a running `bin/*` controller on the current host. Starts one
[H4cker](/scripts/h4cker.md) per server on the current host, 400 ms apart.[^shack-all]

[^shack-all]: `src/commands/shack-all.ts`
