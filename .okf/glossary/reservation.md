---
type: Glossary Term
title: Reservation
description: A claim on RAM of one server held by the RAM manager, with the vocabulary around it.
tags: [glossary, ram]
status: stable
generated: { by: claude/opus-5-5, at: '2026-12-27T13:19:09Z' }
verified: [{ by: 'human:joker9944', at: '2026-12-27T13:46:35Z' }]
sources:
  - id: types
    resource: src/daemons/ram/RamMessageType.ts
---

# Terms

| Term                   | Meaning                                                                                                  |
| ---------------------- | -------------------------------------------------------------------------------------------------------- |
| RAM unit               | thousandths of a GB, so script costs are integers (1.75 GB = 1750). Fields are named `ramMB`             |
| Allocation size        | RAM of one thread of the script that will use the reservation (see [launchpad](/scripts/launchpad.md))   |
| Ticket                 | one thread's worth of allocation. A request asks for N tickets                                           |
| Allotment              | RAM a server can give a request, a whole number of allocations                                           |
| Reservation            | one granted allotment: owner, request name, server, RAM, allocation size, optional timeout               |
| Owner                  | identifier of the requesting client, e.g. `batcher-n00dles`                                              |
| Timeout                | request duration + 2 s. The [RAM manager](/scripts/ram-manager-daemon.md) drops the reservation after it |
| Continuous reservation | the manager's own reservations for running daemons and controllers, rebuilt per request                  |

# Affinity

A request can name preferred servers.[^types]

| `hard` | `anti` | Effect                      |
| ------ | ------ | --------------------------- |
| false  | false  | try the named servers first |
| false  | true   | try the named servers last  |
| true   | false  | only the named servers      |
| true   | true   | never the named servers     |

[^types]: `src/daemons/ram/RamMessageType.ts`
