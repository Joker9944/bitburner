---
type: Terminal Command
title: freeall
description: Prints total, used and available RAM across all rooted servers, as the game reports it.
resource: src/commands/freeall.ts
tags: [command, ram]
status: stable
generated: { by: claude/opus-5-5, at: '2026-12-27T14:08:51Z' }
verified: [{ by: 'human:joker9944', at: '2026-12-27T14:19:36Z' }]
sources:
  - id: freeall
    resource: src/commands/freeall.ts
---

# Overview

```
run commands/freeall.ts
```

Sums `maxRam` and `ramUsed` over every rooted server and prints total, used (with
percentage) and available RAM.[^freeall] Unlike [`threads`](/scripts/threads.md), this is the
game's real usage, not the RAM manager's reservations.

[^freeall]: `src/commands/freeall.ts`
