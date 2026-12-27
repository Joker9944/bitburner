---
type: Terminal Command
title: threads
description: Prints how many weaken-sized threads the RAM manager could still lend, per server and in total.
resource: src/commands/threads.ts
tags: [command, ram]
status: stable
generated: { by: claude/opus-5-5, at: '2026-12-27T14:08:51Z' }
verified: [{ by: 'human:joker9944', at: '2026-12-27T14:19:36Z' }]
sources:
  - id: threads
    resource: src/commands/threads.ts
---

# Overview

```
run commands/threads.ts
```

Prints the result of `lookupThreads` from the
[RAM reservation client](/modules/ram-reservations.md): unreserved RAM per server in
1.75 GB slots, then the total. This is the budget controllers start from.[^threads]

RAM client identifier `command-threads`, shared with
[`reservations`](/scripts/reservations.md).

[^threads]: `src/commands/threads.ts`
