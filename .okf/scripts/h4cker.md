---
type: Script
title: H4cker
description: Per-target entry point that fluffs a server if needed and then batches it forever.
resource: src/bin/H4cker.ts
tags: [controller, hacking]
status: stable
generated: { by: claude/opus-5-5, at: '2026-12-27T14:50:46Z' }
verified: [{ by: 'human:joker9944', at: '2026-12-27T13:46:35Z' }, { by: 'human:joker9944', at: '2026-12-28T21:24:52Z' }]
sources:
  - id: h4cker
    resource: src/bin/H4cker.ts
---

# Overview

Runs [Fluffer](/scripts/fluffer.md) when the target is not at minimum security and maximum
money, then [Batcher](/scripts/batcher.md). Both run inside the H4cker process; H4cker
parses the flags and constructs them directly. Usually
started by [shack-all](/scripts/shack-all.md), one per target.

The intended outcome is a Batcher that runs for as long as the game does. Fluffing is only
the setup for it.

# Usage

```
run bin/H4cker.ts <target> [--hack-percentage-suggestion 0.2]
```

| Argument                       | Default   | Meaning                      |
| ------------------------------ | --------- | ---------------------------- |
| `<target>`                     | `n00dles` | hostname to hack             |
| `--hack-percentage-suggestion` | `0.2`     | passed to Batcher, see there |

Autocomplete offers the same flags.

# Side effects

- Logs `Fluffing` / `Batching` to its log and the terminal.
- Everything else is done by Fluffer and Batcher, see the
  [batch lifecycle](/architecture/batch-lifecycle.md).
