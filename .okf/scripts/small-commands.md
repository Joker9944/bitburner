---
type: Terminal Command
title: Small commands
description: One-line utilities — collect-lit, karma, print-port, sync — and the playground scratch script.
tags: [command]
status: stable
generated: { by: claude/opus-5-5, at: '2026-12-27T15:28:30Z' }
verified: [{ by: 'human:joker9944', at: '2026-12-27T14:19:36Z' }, { by: 'human:joker9944', at: '2026-12-28T21:24:52Z' }]
sources:
  - id: collect-lit
    resource: src/commands/collect-lit.ts
  - id: karma
    resource: src/commands/karma.ts
  - id: print-port
    resource: src/commands/print-port.ts
  - id: playground
    resource: src/playground.ts
  - id: sync
    resource: src/commands/sync.ts
---

# Commands

| Script                            | Does                                                                                                                                                                                    |
| --------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `commands/collect-lit.ts`         | copies every `.lit` file on the network that the current server lacks onto it[^collect-lit]                                                                                             |
| `commands/karma.ts`               | prints the player's karma (`ns.heart.break()`)[^karma]                                                                                                                                  |
| `commands/sync.ts`                | copies the [launchpad workers](/scripts/launchpad.md) from `home` to every server, replacing older copies; needed after a worker changes, since R00ter only copies when it roots[^sync] |
| `commands/print-port.ts [<port>]` | prints whether a port (default 1) is full and its head message, for debugging the [IPC](/modules/ipc.md)[^print-port]                                                                   |
| `playground.ts`                   | scratch space for trying things out. Its content is disposable and deliberately not documented[^playground]                                                                             |

[^collect-lit]: `src/commands/collect-lit.ts`

[^karma]: `src/commands/karma.ts`

[^print-port]: `src/commands/print-port.ts`

[^playground]: `src/playground.ts`

[^sync]: `src/commands/sync.ts`
