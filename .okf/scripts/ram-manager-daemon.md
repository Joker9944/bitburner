---
type: Daemon
title: RAM manager daemon
description: Central bookkeeper that lends network RAM to controllers as timed reservations.
resource: src/daemons/ram/RamManagerDaemon.ts
tags: [daemon, ram]
status: stable
generated: { by: claude/opus-5-5, at: '2026-12-27T14:27:56Z' }
verified: [{ by: 'human:joker9944', at: '2026-12-27T13:46:35Z' }, { by: 'human:joker9944', at: '2026-12-27T14:44:24Z' }]
sources:
  - id: daemon
    resource: src/daemons/ram/RamManagerDaemon.ts
  - id: endpoints
    resource: src/daemons/ram/RamManagerEndpoints.ts
---

# Overview

Keeps a table of the RAM of every rooted server and a table of
[reservations](/glossary/reservation.md) per server. Controllers ask it where they may
run threads instead of inspecting servers themselves. It does **not** read actual RAM
usage: free RAM is `maxRam - reserved`.[^daemon]

Identifier `daemon-ram-manager`. Listens on port 1, answers on port 2
(see [port map](/architecture/ports.md)). Clients use the
[RAM reservation module](/modules/ram-reservations.md).

# Per request

Before handling each message, in this order:

1. Refresh the RAM table from all rooted servers.
2. Rebuild **continuous reservations**: one per running `daemons/*` or `bin/*` script
   file per server, so long-running scripts are never lent out.
3. Drop reservations whose timeout has passed.

# Endpoints

| Endpoint                    | Data in                      | Response                                                                                          | Effect                                                     |
| --------------------------- | ---------------------------- | ------------------------------------------------------------------------------------------------- | ---------------------------------------------------------- |
| `requestReservation`        | list of reservation requests | reservations grouped by request name, or `{}` when nothing fits                                   | releases all of the requester's earlier reservations first |
| `releaseReservation`        | none                         | `OK`                                                                                              | releases all of the requester's reservations               |
| `lookupReservations`        | none                         | the whole reservation table                                                                       | none                                                       |
| `lookupFreeRamByAllotments` | allocation size              | free RAM per server, rounded down to whole allocations, ignoring the requester's own reservations | none                                                       |

# Allocation

Servers are tried in an order set by the request's [affinity](/glossary/reservation.md).
Each server gets as many whole allocations as fit until the request is covered. A request
may come back partially filled.

# Fixed reservations

`home` always carries a 20 GB reservation (`player`) so manually run scripts, such as
navigation and other terminal commands, have room.[^daemon]

[^daemon]: `src/daemons/ram/RamManagerDaemon.ts`

[^endpoints]: `src/daemons/ram/RamManagerEndpoints.ts`
