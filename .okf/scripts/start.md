---
type: Terminal Command
title: start
description: Launches all daemons on home.
resource: src/commands/start.ts
tags: [command, startup]
status: stable
generated: { by: claude/opus-5-5, at: '2026-12-27T14:55:48Z' }
verified: [{ by: 'human:joker9944', at: '2026-12-27T13:46:35Z' }, { by: 'human:joker9944', at: '2026-12-28T21:24:52Z' }]
sources:
  - id: start
    resource: src/commands/start.ts
---

# Overview

```
run commands/start.ts
```

Runs every script in `DaemonScripts` on `home` with one thread and no arguments, skipping
daemons that already run, so each daemon exists exactly once. Safe to run again, e.g.
after killing one daemon. See the
[startup order](/architecture/overview.md#startup).[^start]

[^start]: `src/commands/start.ts`
