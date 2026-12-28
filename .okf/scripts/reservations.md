---
type: Terminal Command
title: reservations
description: Prints every RAM reservation per server with owner, size and timeout.
resource: src/commands/reservations.ts
tags: [command, ram]
status: stable
generated: { by: claude/opus-5-5, at: '2026-12-27T14:57:27Z' }
verified: [{ by: 'human:joker9944', at: '2026-12-27T14:19:36Z' }, { by: 'human:joker9944', at: '2026-12-28T21:24:52Z' }]
sources:
  - id: reservations
    resource: src/commands/reservations.ts
---

# Overview

```
run commands/reservations.ts
```

Asks the [RAM manager](/scripts/ram-manager-daemon.md) for its whole reservation table and
prints, per server, the reserved share of max RAM and each
[reservation](/glossary/reservation.md): owner, request name, RAM, allocation size and, for
timed reservations, the timeout. Ends with network totals.[^reservations]

RAM client identifier `command-reservations`.

[^reservations]: `src/commands/reservations.ts`
