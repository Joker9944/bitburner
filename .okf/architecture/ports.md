---
type: Architecture
title: Port map
description: Which Netscript port carries which traffic, who writes and reads it, and how stale messages are dropped.
tags: [architecture, ipc, ports]
status: stable
generated: { by: claude/opus-5-5, at: '2026-12-27T14:27:56Z' }
verified: [{ by: 'human:joker9944', at: '2026-12-27T13:46:35Z' }, { by: 'human:joker9944', at: '2026-12-27T14:44:24Z' }]
sources:
  - id: enums
    resource: src/lib/enums.ts
  - id: ipc
    resource: src/lib/ipc/
---

# Overview

All inter-script traffic uses Netscript ports through the [IPC module](/modules/ipc.md).
Every message is a JSON [envelope](/modules/ipc.md#envelope) addressed to one recipient
identifier. Port numbers live in `PortIndex`.[^enums]

# Ports

| Port | `PortIndex`            | Pattern                            | Writers                                                                  | Readers                                | Cleaned |
| ---- | ---------------------- | ---------------------------------- | ------------------------------------------------------------------------ | -------------------------------------- | ------- |
| 1    | `ramMessagingClientIn` | requests to the RAM manager        | every RAM client (`fluffer-<host>`, `batcher-<host>`, `command-threads`) | RamManager                             | yes     |
| 2    | `ramMessagingServerIn` | responses from the RAM manager     | RamManager                                                               | RAM clients                            | yes     |
| 3    | `cncBroadcasting`      | broadcast, latest value only       | CnCBroadcaster                                                           | Fluffer, Batcher (peek, never consume) | no      |
| 4    | `cncMessaging`         | requests and responses on one port | `cnc` command, CnCBroadcaster                                            | both                                   | yes     |

`PortCleanup` lists the ports the [port cleanup daemon](/scripts/port-cleanup-daemon.md)
watches. Port 3 is excluded because its single message is meant to stay.

# Head-of-line behaviour

A reader only ever looks at the **first** message of a port. If it is addressed to
someone else, the reader sleeps 200 ms and looks again. A message whose recipient
never reads it blocks every other reader of that port until the port cleanup daemon
drops it (older than 10 s, checked every 10 s).[^ipc]

[^enums]: `PortIndex` and `PortCleanup` in `src/lib/enums.ts`

[^ipc]: `src/lib/ipc/IpcPortClient.ts`
