---
type: Terminal Command
title: pathfinder
description: Prints the connect path from the current server to a target.
resource: src/commands/pathfinder.ts
tags: [command, network]
status: stable
generated: { by: claude/opus-5-5, at: '2026-12-27T14:08:51Z' }
verified: [{ by: 'human:joker9944', at: '2026-12-27T14:19:36Z' }]
sources:
  - id: pathfinder
    resource: src/commands/pathfinder.ts
---

# Overview

```
run commands/pathfinder.ts <target>
```

Prints the hostnames from the current server to the target, joined with `->`. Works
without the Singularity API, for connecting by hand. [`jump`](/scripts/jump.md) follows the
same path automatically.[^pathfinder]

[^pathfinder]: `src/commands/pathfinder.ts`
