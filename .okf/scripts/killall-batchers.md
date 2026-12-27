---
type: Terminal Command
title: killall-batchers
description: Kills every H4cker, Fluffer and Batcher process on the network.
resource: src/commands/killall-batchers.ts
tags: [command, hacking]
status: stable
generated: { by: claude/opus-5-5, at: '2026-12-27T14:08:51Z' }
verified: [{ by: 'human:joker9944', at: '2026-12-27T14:19:36Z' }]
sources:
  - id: killall
    resource: src/commands/killall-batchers.ts
---

# Overview

```
run commands/killall-batchers.ts
```

Kills every process running a `BatcherScripts` file on any server.[^killall]
Launchpad workers already in flight finish on their own. The controllers'
[reservations](/glossary/reservation.md) stay until they time out, because nothing releases
them.

[^killall]: `src/commands/killall-batchers.ts`
