---
type: Daemon
title: CnC broadcaster daemon
description: Holds the global bounds for all controllers, persists them, and broadcasts every change.
resource: src/daemons/cnc/CnCBroadcasterDaemon.ts
tags: [daemon, cnc]
status: stable
generated: { by: claude/opus-5-5, at: '2026-12-27T13:19:09Z' }
verified: [{ by: 'human:joker9944', at: '2026-12-27T13:46:35Z' }]
sources:
  - id: daemon
    resource: src/daemons/cnc/CnCBroadcasterDaemon.ts
---

# Overview

Owns the [bounds](/glossary/bounds.md). On start it loads them from
`/data/cnc.json` on `home`, falling back to its flags, and broadcasts them on port 3.
Afterwards it serves get/set requests from the [`cnc`](/scripts/cnc.md) command on
port 4. Every `set` is written back to `/data/cnc.json` and broadcast again.[^daemon]

Identifier `daemon-cnc`.

# Usage

```
run daemons/cnc/CnCBroadcasterDaemon.ts [--max-hack-percentage 0.3] [--max-threads 500]
```

Flags apply only when `/data/cnc.json` does not exist yet. Normally started by
[`start`](/scripts/start.md) without flags.

[^daemon]: `src/daemons/cnc/CnCBroadcasterDaemon.ts`
