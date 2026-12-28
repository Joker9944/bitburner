---
type: Glossary Term
title: Claim
description: RAM held by one requester through the hardware manager, with the vocabulary around it.
tags: [glossary, ram, hardware]
status: stable
generated: { by: claude/opus-5-5, at: '2026-12-28T21:11:03Z' }
verified: [{ by: 'human:joker9944', at: '2026-12-28T21:24:52Z' }]
sources:
  - id: types
    resource: src/daemons/hardware/HardwareMessageType.ts
  - id: client
    resource: src/daemons/hardware/HardwareClient.ts
---

# Terms

| Term          | Meaning                                                                                                                     |
| ------------- | --------------------------------------------------------------------------------------------------------------------------- |
| Claim         | RAM on one or more servers held by one requester under a claim id, with an optional duration                                |
| Requester     | identifier of the client script, e.g. `exp-grinder-foodnstuff`. One requester can hold several claims                       |
| Claim id      | name of a claim, unique per requester, e.g. `weaken`                                                                        |
| Duration      | ms a claim stays valid after each renewal. Without one it never expires                                                     |
| Slot          | the right to plan and claim, given to one queued client at a time for 10 s                                                  |
| Ticket        | number of the open slot; a claim is only considered when it carries it                                                      |
| Snapshot      | cores and unclaimed RAM of every rooted server, sent with the ticket                                                        |
| Placement     | named group of threads of one script within a plan, e.g. `weaken`, by server                                                |
| 1-core thread | unit of `fill` targets: the effect of one thread on a 1-core server. A thread on a server with more cores can be worth more |
| RAM unit      | thousandths of a GB, as for [reservations](/glossary/reservation.md). Fields are named `ramMB`                              |

# Renewal answers

Values of `RenewState`.[^types]

| `RenewState` | Meaning                                                                       |
| ------------ | ----------------------------------------------------------------------------- |
| `valid`      | renewed                                                                       |
| `changed`    | renewed, but the rooted servers' cores or RAM differ from when it was planned |
| `revoked`    | not renewed: unknown or expired, plan and claim again                         |

[^types]: `src/daemons/hardware/HardwareMessageType.ts`
