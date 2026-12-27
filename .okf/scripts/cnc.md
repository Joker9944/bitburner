---
type: Terminal Command
title: cnc
description: Shows or changes the global bounds held by the CnC broadcaster daemon.
resource: src/commands/cnc.ts
tags: [command, cnc]
status: stable
generated: { by: claude/opus-5-5, at: '2026-12-27T13:19:09Z' }
verified: [{ by: 'human:joker9944', at: '2026-12-27T13:46:35Z' }]
sources:
  - id: cnc
    resource: src/commands/cnc.ts
---

# Overview

```
run commands/cnc.ts                                   # print current bounds
run commands/cnc.ts --max-hack-percentage 0.5         # change one bound
run commands/cnc.ts --max-threads 2000 --max-hack-percentage 0.4
```

Reads the [bounds](/glossary/bounds.md) from the
[CnC broadcaster daemon](/scripts/cnc-broadcaster-daemon.md). When a flag is given, sends
the changed bounds back, which persists and re-broadcasts them. `-1` (the default) means
"leave unchanged". Identifier `command-cnc`, port 4.[^cnc]

[^cnc]: `src/commands/cnc.ts`
