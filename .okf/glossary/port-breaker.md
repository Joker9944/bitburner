---
type: Glossary Term
title: Port breaker
description: The five programs that open ports on a server, which decide which servers can be rooted.
tags: [glossary, rooting]
status: stable
generated: { by: claude/opus-5-5, at: '2026-12-27T14:08:51Z' }
verified: [{ by: 'human:joker9944', at: '2026-12-27T14:19:36Z' }]
sources:
  - id: enums
    resource: src/lib/enums.ts
---

# Definition

A program that opens one port on a server: `BruteSSH.exe`, `FTPCrack.exe`, `relaySMTP.exe`,
`HTTPWorm.exe`, `SQLInject.exe` (`PortBreakerFiles`, in darkweb price order).[^enums] A
server can be nuked once at least `numOpenPortsRequired` ports are open, so the number of
owned port breakers decides what the [R00ter daemon](/scripts/r00ter-daemon.md) can root.
Bought with [`sbuy`](/scripts/sbuy.md).

[^enums]: `PortBreakerFiles` in `src/lib/enums.ts`
