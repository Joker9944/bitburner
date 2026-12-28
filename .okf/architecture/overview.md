---
type: Architecture
title: System overview
description: How the script layers fit together, from startup to the per-target hacking loop.
tags: [architecture, startup]
status: stable
generated: { by: claude/opus-5-5, at: '2026-12-28T21:13:02Z' }
verified:
  [
    { by: 'human:joker9944', at: '2026-12-27T13:46:35Z' },
    { by: 'human:joker9944', at: '2026-12-27T14:19:36Z' },
    { by: 'human:joker9944', at: '2026-12-28T21:24:52Z' },
  ]
sources:
  - id: enums
    resource: src/lib/enums.ts
  - id: start
    resource: src/commands/start.ts
  - id: shack-all
    resource: src/commands/shack-all.ts
---

# Overview

Everything runs on `home`. Long-running **daemons** provide shared services over
[Netscript ports](/architecture/ports.md). **Controllers** in `bin/` own one target
server each and run single-operation [launchpad](/scripts/launchpad.md) workers across
the whole network. **Commands** in `commands/` are terminal tools.

# Layers

| Layer       | Directory        | Lifetime                  | Role                                                                      |
| ----------- | ---------------- | ------------------------- | ------------------------------------------------------------------------- |
| Daemons     | `src/daemons/`   | until killed              | shared services: RAM accounting, bounds, port hygiene, rooting, backdoors |
| Controllers | `src/bin/`       | until killed or done      | per-target loops that size, reserve and launch workers                    |
| Workers     | `src/launchpad/` | one hack/grow/weaken call | the only scripts that touch a target                                      |
| Commands    | `src/commands/`  | one-shot                  | operator tools for the terminal                                           |
| Library     | `src/lib/`       | n/a                       | IPC, formulas, logging, network traversal                                 |

# Startup

1. [`start`](/scripts/start.md) launches every daemon in `DaemonScripts` on `home`,
   in enum order: PortCleanup, CnCBroadcaster, R00ter, RamManager, Backd00r.[^enums]
2. [R00ter](/scripts/r00ter-daemon.md) roots servers as port openers become available. The
   [RAM manager](/scripts/ram-manager-daemon.md) only lends RAM on rooted servers.
3. [`shack-all`](/scripts/shack-all.md) starts one [H4cker](/scripts/h4cker.md) per
   rooted server with money and growth that has no controller yet.[^shack-all]
4. Each H4cker preps its target ([fluffing](/glossary/fluffing.md)), then batches it
   forever. See [batch lifecycle](/architecture/batch-lifecycle.md).

# Services

| Daemon          | Talks over                                        | Concept                                                        |
| --------------- | ------------------------------------------------- | -------------------------------------------------------------- |
| RamManager      | ports 1 and 2 (request/response)                  | [RAM manager daemon](/scripts/ram-manager-daemon.md)           |
| CnCBroadcaster  | port 3 (broadcast), port 4 (request/response)     | [CnC broadcaster daemon](/scripts/cnc-broadcaster-daemon.md)   |
| HardwareManager | ports 5 and 6 (request/response), started by hand | [Hardware manager daemon](/scripts/hardware-manager-daemon.md) |
| PortCleanup     | ports 1, 2, 4, 6 (drops stale messages)           | [Port cleanup daemon](/scripts/port-cleanup-daemon.md)         |
| R00ter          | none                                              | [R00ter daemon](/scripts/r00ter-daemon.md)                     |
| Backd00r        | none (Singularity)                                | [Backd00r daemon](/scripts/backd00r-daemon.md)                 |

[^enums]: `DaemonScripts` in `src/lib/enums.ts`

[^shack-all]: `src/commands/shack-all.ts`
