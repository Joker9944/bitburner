---
type: Module
title: RAM reservations (client side)
description: Client, message types and launch helper that controllers use to borrow RAM from the RAM manager.
resource: src/daemons/ram/
tags: [library, ram]
status: stable
generated: { by: claude/opus-5-5, at: '2026-12-27T14:55:18Z' }
verified: [{ by: 'human:joker9944', at: '2026-12-27T13:46:35Z' }, { by: 'human:joker9944', at: '2026-12-28T21:24:52Z' }]
sources:
  - id: client
    resource: src/daemons/ram/IpcRamClient.ts
  - id: types
    resource: src/daemons/ram/RamMessageType.ts
  - id: exec
    resource: src/daemons/ram/execReservations.ts
---

# Overview

The controller-side counterpart of the [RAM manager daemon](/scripts/ram-manager-daemon.md).
Terms are explained under [reservation](/glossary/reservation.md).

# Client (`IpcRamClient`)

Created with `createRamClient(ns, identifier)`, a duplex messaging client on ports 2 → 1.[^client]

| Method                        | Returns                              | Notes                                                                                                 |
| ----------------------------- | ------------------------------------ | ----------------------------------------------------------------------------------------------------- |
| `reserveThreads(...requests)` | reservations grouped by request name | toasts an error and throws, naming the client and the requests, when nothing at all could be reserved |
| `releaseReservations()`       | nothing                              | releases everything this identifier holds                                                             |
| `lookupThreads()`             | weaken-sized threads per server      | free RAM ÷ 1750                                                                                       |
| `lookupTotalThreads()`        | sum of the above                     | the thread budget controllers start from                                                              |
| `lookupReservations()`        | the full reservation table           | used by the `reservations` command                                                                    |

# Launching (`execReservations`)

Runs one script per reservation with `ramMB / allocationSize` threads on the reservation's
host, passing the given arguments. Returns how many threads actually started, so callers
can compare started, calculated and reserved counts.[^exec]

# Helpers

`calculateTickets` (threads in one reservation) and `calculateTotalTickets` (threads
across a list).[^types]

[^client]: `src/daemons/ram/IpcRamClient.ts`

[^exec]: `src/daemons/ram/execReservations.ts`

[^types]: `src/daemons/ram/RamMessageType.ts`
