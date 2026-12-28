---
type: Module
title: Hardware claims (client side)
description: Client and claim builder that controllers use to plan and claim RAM from the hardware manager.
resource: src/daemons/hardware/HardwareClient.ts
tags: [library, ram, hardware]
status: stable
generated: { by: claude/opus-5-5, at: '2026-12-28T21:11:03Z' }
verified: [{ by: 'human:joker9944', at: '2026-12-28T21:24:52Z' }]
sources:
  - id: client
    resource: src/daemons/hardware/HardwareClient.ts
  - id: types
    resource: src/daemons/hardware/HardwareMessageType.ts
---

# Overview

The controller-side counterpart of the
[hardware manager daemon](/scripts/hardware-manager-daemon.md). Terms are explained
under [claim](/glossary/claim.md).

# Client (`HardwareClient`)

Created with `createHardwareClient(ns, identifier)`; the identifier is the requester and
is shared by every claim of the script.[^client]

| Method     | Does                                                           |
| ---------- | -------------------------------------------------------------- |
| `planSlot` | waits for a slot, returns an empty `ClaimPlan` on its snapshot |
| `enqueue`  | waits for a slot, returns ticket and snapshot                  |
| `claim`    | sends ticket and claim, `true` when granted                    |
| `renew`    | renews a claim by id, returns a `RenewState`                   |
| `release`  | drops a claim by id                                            |

# Claim builder (`ClaimPlan`)

Builds one claim from the slot's snapshot. Every placement sees only the RAM the earlier
ones left.[^client]

| Method            | Does                                                                                                      |
| ----------------- | --------------------------------------------------------------------------------------------------------- |
| `fill`            | places threads over as many servers as needed until their weighted sum reaches a target in 1-core threads |
| `place`           | places one thread on the first server it fits on                                                          |
| `identifier`      | sets the claim id                                                                                         |
| `duration`        | sets the claim duration in ms                                                                             |
| `fits`, `failure` | whether every placement fit, and if not, which one and how much of it did                                 |
| `retry`           | an empty plan on the same ticket and snapshot, keeping id and duration                                    |
| `placements`      | threads per placement name and server, for starting the scripts                                           |
| `claim`           | sends the claim; throws when the plan failed or has no id                                                 |

- **Order:** `mostCores` or `fewestCores` first, ties to the most unclaimed RAM.
- **Weights:** `fill` takes a function from a server's core count to what one thread
  there is worth in 1-core threads. Work without a core bonus passes `() => 1`, which
  makes the target a plain thread count.
- **Rounding:** per server, `fill` takes the threads that fit or the threads still
  needed, whichever is smaller. Sums compare with a tolerance of 1e-6 threads.
- **Failure:** the first placement that doesn't fit is recorded and later placements do
  nothing. A failed `fill` leaves no partial placement behind.
- **Names:** a placement name can be used once per plan.

[^client]: `src/daemons/hardware/HardwareClient.ts`
