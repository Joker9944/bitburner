---
type: Terminal Command
title: crawl
description: Prints the network as a tree with rooting status, hacking stats and an estimated value per server.
resource: src/commands/crawl.ts
tags: [command, network]
status: stable
generated: { by: claude/opus-5-5, at: '2026-12-27T14:08:51Z' }
verified: [{ by: 'human:joker9944', at: '2026-12-27T14:19:36Z' }]
sources:
  - id: crawl
    resource: src/commands/crawl.ts
---

# Overview

```
run commands/crawl.ts [<origin>] [--max-depth -1] [--watch]
```

| Argument      | Default        | Meaning                                  |
| ------------- | -------------- | ---------------------------------------- |
| `<origin>`    | current server | root of the printed tree                 |
| `--max-depth` | `-1`           | levels below the origin, `-1` = no limit |
| `--watch`     | `false`        | reprint the tree every 2 s               |

# Per server

| Line         | Shown when                         | Content                                                                                                                           |
| ------------ | ---------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| Header       | always                             | indent by depth, `>` rooted, `H` rootable now, `\|` not yet, hostname                                                             |
| Backdoor     | rooted, not purchased, no backdoor | hint that a backdoor can be installed                                                                                             |
| Requirements | not rooted                         | hacking level and port breakers, owned vs required                                                                                |
| Specs        | data available                     | security above minimum, money, growth rate                                                                                        |
| Hacking      | rooted, has money                  | money and hack exp per second, threads and [server value](/modules/hgw-formulas.md#server-value) for a batch at 30 % of max money |
| Hardware     | has RAM                            | cores and RAM use                                                                                                                 |

The hacking line assumes a prepped server and a fixed 30 % hack, not the live
[bounds](/glossary/bounds.md).[^crawl]

[^crawl]: `src/commands/crawl.ts`
