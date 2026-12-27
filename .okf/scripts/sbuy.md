---
type: Terminal Command
title: sbuy
description: Buys the TOR router and port breaker programs from the darkweb.
resource: src/commands/sbuy.ts
tags: [command, singularity, rooting]
status: stable
generated: { by: claude/opus-5-5, at: '2026-12-27T14:08:51Z' }
verified: [{ by: 'human:joker9944', at: '2026-12-27T14:19:36Z' }]
sources:
  - id: sbuy
    resource: src/commands/sbuy.ts
---

# Overview

Requires the Singularity API.

```
run commands/sbuy.ts --all              # every port breaker
run commands/sbuy.ts --next             # the cheapest one not yet owned
run commands/sbuy.ts BruteSSH.exe ...   # the named ones
```

Buys the TOR router first (aborts if that fails), then each selected
[port breaker](/glossary/port-breaker.md) not yet owned. `--next` follows the order of
`PortBreakerFiles`, which is the darkweb's price order.[^sbuy]

[^sbuy]: `src/commands/sbuy.ts`
