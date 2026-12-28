---
type: Daemon
title: Hardware manager daemon
description: Hands out network RAM as claims, letting one client at a time plan against a snapshot of cores and free RAM.
resource: src/daemons/hardware/HardwareManagerDaemon.ts
tags: [daemon, ram, hardware]
status: stable
generated: { by: claude/opus-5-5, at: '2026-12-28T21:11:03Z' }
verified: [{ by: 'human:joker9944', at: '2026-12-28T21:24:52Z' }]
sources:
  - id: daemon
    resource: src/daemons/hardware/HardwareManagerDaemon.ts
  - id: types
    resource: src/daemons/hardware/HardwareMessageType.ts
  - id: endpoints
    resource: src/daemons/hardware/HardwareEndpoints.ts
---

# Overview

Keeps a table of [claims](/glossary/claim.md) per requester. Clients plan their own
placement against a snapshot of the rooted servers' cores and unclaimed RAM, then claim
the result; the manager only checks that it fits. Clients use the
[hardware claims module](/modules/hardware-claims.md).[^daemon]

Identifier `daemon-hardware-manager`. Reads requests on port 5, answers on port 6 (see
[port map](/architecture/ports.md)). Started by hand:
`run daemons/hardware/HardwareManagerDaemon.ts`.

# Main loop

1. Wait for one request, at most 20 polls of 200 ms, and handle it.
2. Close the slot if its deadline passed.
3. Open the next slot if none is open and a client is queued.

# Endpoints

| Endpoint  | Behaviour                                                                                                                                                                   |
| --------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `enqueue` | queues the request; it is answered when its slot opens                                                                                                                      |
| `claim`   | rejected unless it carries the open slot's ticket. Otherwise closes the slot, then grants the claim if every host has the RAM and the requester holds no claim with that id |
| `renew`   | `revoked` for an unknown or expired claim, otherwise refreshes it and answers `valid` or `changed`                                                                          |
| `release` | drops the claim, if any                                                                                                                                                     |

Endpoint values live in `HardwareEndpoints`.[^endpoints]

# Slot

Opening a slot takes the next queued `enqueue`, hands out the next ticket and answers
with the snapshot. The holder has 10 s to send its claim. A slot whose holder died
blocks the queue until that deadline.[^daemon]

# Snapshots

| Snapshot | Content                                                                    | Used for                                 |
| -------- | -------------------------------------------------------------------------- | ---------------------------------------- |
| used     | cores and `maxRam` minus every claim on the server, after dropping expired | the answer to `enqueue`, the grant check |
| total    | cores and `maxRam`                                                         | the `changed` baseline                   |

Only rooted servers appear. Free RAM comes from claims alone: scripts running without a
claim are invisible to the manager.[^daemon]

# Expiry and `changed`

- A claim with a `duration` expires when it isn't renewed within that time; without one
  it never expires. Expired claims are dropped when a used snapshot is built, and
  answered with `revoked` on renewal.
- A claim stores the total snapshot taken when its slot opened. A renewal compares it
  with the current one as JSON; once they differ, the claim answers `changed` for the
  rest of its life.[^daemon]

# Standing claims

Held by the manager itself, without a duration:

| Claim id                  | RAM                               |
| ------------------------- | --------------------------------- |
| `player`                  | 20 GB on `home`                   |
| `daemon-hardware-manager` | the manager's own RAM on its host |

[^daemon]: `src/daemons/hardware/HardwareManagerDaemon.ts`

[^endpoints]: `src/daemons/hardware/HardwareEndpoints.ts`
