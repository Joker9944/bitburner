---
type: Script
title: H4cker
description: Per-target entry point that fluffs a server if needed and then batches it forever.
resource: src/bin/H4cker.ts
tags: [controller, hacking]
status: stable
generated: { by: claude/opus-5-5, at: '2026-12-27T13:40:00Z' }
verified: [{ by: 'human:joker9944', at: '2026-12-27T13:46:35Z' }]
sources:
  - id: h4cker
    resource: src/bin/H4cker.ts
---

# Overview

Runs [Fluffer](/scripts/fluffer.md) when the target is not at minimum security and maximum
money, then [Batcher](/scripts/batcher.md). Both run inside the H4cker process. Usually
started by [shack-all](/scripts/shack-all.md), one per target.

The intended outcome is a Batcher that runs for as long as the game does. Fluffing is only
the setup for it.

# Usage

```
run bin/H4cker.ts <target>
```

| Argument   | Default   | Meaning          |
| ---------- | --------- | ---------------- |
| `<target>` | `n00dles` | hostname to hack |

Autocomplete offers Batcher's flags (`--max-hack-percentage`,
`--hack-percentage-suggestion`), meant to be passed through to Batcher.

# Side effects

- Logs `Fluffing` / `Batching` to its log and the terminal.
- Everything else is done by Fluffer and Batcher, see the
  [batch lifecycle](/architecture/batch-lifecycle.md).
