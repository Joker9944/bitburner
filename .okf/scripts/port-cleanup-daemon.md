---
type: Daemon
title: Port cleanup daemon
description: Drops messages that have waited at the head of a messaging port for more than 10 seconds.
resource: src/daemons/PortCleanupDaemon.ts
tags: [daemon, ipc]
status: stable
generated: { by: claude/opus-5-5, at: '2026-12-27T13:19:09Z' }
verified: [{ by: 'human:joker9944', at: '2026-12-27T13:46:35Z' }]
sources:
  - id: daemon
    resource: src/daemons/PortCleanupDaemon.ts
---

# Overview

Every 10 s, looks at the first message of each port in `PortCleanup` (1, 2, 4) and
removes it if it was sent more than 10 s ago, logging it as a warning. Without this, a
message for a reader that died would block its port forever (see
[head-of-line behaviour](/architecture/ports.md#head-of-line-behaviour)).[^daemon]

Only the head message is checked, so it removes at most one message per port per cycle.

[^daemon]: `src/daemons/PortCleanupDaemon.ts`
