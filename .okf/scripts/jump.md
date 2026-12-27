---
type: Terminal Command
title: jump
description: Moves the terminal to any server by connecting along the network path.
resource: src/commands/jump.ts
tags: [command, network, singularity]
status: stable
generated: { by: claude/opus-5-5, at: '2026-12-27T14:08:51Z' }
verified: [{ by: 'human:joker9944', at: '2026-12-27T14:19:36Z' }]
sources:
  - id: jump
    resource: src/commands/jump.ts
---

# Overview

Requires the Singularity API.

```
run commands/jump.ts <target>
```

`home` is connected to directly. Any other target is reached by `singularity.connect` along
the path from the current server, found with the network tree from the
[common helpers](/modules/common.md#network). Prints an error when the target doesn't
exist.[^jump] [`pathfinder`](/scripts/pathfinder.md) prints the same path without moving.

[^jump]: `src/commands/jump.ts`
