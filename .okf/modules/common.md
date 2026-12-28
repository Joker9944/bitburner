---
type: Module
title: Common helpers
description: Shared enums, argument parsing helpers, network traversal and the leftover-worker wait.
resource: src/lib/
tags: [library]
status: stable
generated: { by: claude/opus-5-5, at: '2026-12-27T15:05:32Z' }
verified: [{ by: 'human:joker9944', at: '2026-12-27T13:46:35Z' }, { by: 'human:joker9944', at: '2026-12-28T21:24:52Z' }]
sources:
  - id: enums
    resource: src/lib/enums.ts
  - id: args
    resource: src/lib/positionalArgument.ts
  - id: netnode
    resource: src/lib/NetNode.ts
  - id: running
    resource: src/lib/runningHackingScripts.ts
  - id: can-hack
    resource: src/lib/canHack.ts
---

# enums

| Enum                                                        | Holds                                                  |
| ----------------------------------------------------------- | ------------------------------------------------------ |
| `DaemonScripts`, `BatcherScripts`, `LaunchpadScripts`       | script paths as the game reports them (no leading `/`) |
| `PortIndex`, `PortCleanup`                                  | the [port map](/architecture/ports.md)                 |
| `scriptCost`                                                | launchpad RAM per thread in thousandths of a GB        |
| `Security`                                                  | security added per hack and grow thread                |
| `CommonArgs`                                                | flag names shared between scripts                      |
| `PortBreakerFiles`, `BackdoorPropertyServers`, `MoneyValue` | used by R00ter, Backd00r and server ranking            |

[^enums]

# Arguments

`ArgsSchema` types an `ns.flags` schema. `positionalArgument(args, i, default)` returns
the i-th positional argument from `ns.flags` output, or the default.[^args]

# Network

`getNetNodes(ns)` returns every server reachable from `home` by recursive `scan`, as a
flat list. `getNetTree` keeps the tree, each node knowing parent, children and depth.
`findNetPath(ns, from, to)` gives the connect path between any two servers: up from
`from` to the closest common ancestor, then down to `to`.[^netnode]

# Hackable now

`canHack(server, hackingLevel)` is true when the server is rooted and the hacking level
meets its requirement, the condition for hack, grow and weaken to work.[^can-hack]

# Waiting for leftover workers

`runningHackingScripts(ns, target)` blocks until no launchpad worker on any server still
has `target` as an argument. Controllers call it first, so a restarted controller never
overlaps the previous one's workers.[^running]

[^enums]: `src/lib/enums.ts`

[^args]: `src/lib/positionalArgument.ts`, `src/lib/ArgsSchema.ts`

[^netnode]: `src/lib/NetNode.ts`

[^running]: `src/lib/runningHackingScripts.ts`

[^can-hack]: `src/lib/canHack.ts`
