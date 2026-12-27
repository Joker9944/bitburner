---
type: Glossary Term
title: HGW batch
description: One round of hack, grow and weaken sized so the target ends where it started.
tags: [glossary, hacking, batching]
status: stable
generated: { by: claude/opus-5-5, at: '2026-12-27T14:03:29Z' }
verified: [{ by: 'human:joker9944', at: '2026-12-27T13:46:35Z' }, { by: 'human:joker9944', at: '2026-12-27T14:05:52Z' }]
sources:
  - id: wiki-concept
    resource: https://github.com/bitburner-official/bitburner-src/blob/dev/src/Documentation/doc/en/programming/hackingalgorithms.md#concept
    title: Bitburner documentation, hacking algorithms, Batcher / Concept
  - id: wiki-proto
    resource: https://github.com/bitburner-official/bitburner-src/blob/dev/src/Documentation/doc/en/programming/hackingalgorithms.md#proto-batcher
    title: Bitburner documentation, hacking algorithms, Batcher / Proto-batcher
  - id: wiki-shotgun
    resource: https://github.com/bitburner-official/bitburner-src/blob/dev/src/Documentation/doc/en/programming/hackingalgorithms.md#shotgun-batcher
    title: Bitburner documentation, hacking algorithms, Batcher / Shotgun Batcher
  - id: wiki-jit
    resource: https://github.com/bitburner-official/bitburner-src/blob/dev/src/Documentation/doc/en/programming/hackingalgorithms.md#just-in-time-jit-batcher
    title: Bitburner documentation, hacking algorithms, Batcher / Just-In-Time ("JIT") Batcher
---

# Definition

A group of hack, grow and weaken actions against one target, sized so the target returns
to minimum security and maximum money once all of them land. The documentation's HWGW
batch has four actions: hack, a weaken for hack's security, a grow for hack's money, and a
weaken for grow's security, delayed so they finish in that order.[^wiki-concept]

# In this codebase

[Batcher](/scripts/batcher.md) differs from that template in three ways:

| Aspect            | Documentation          | Batcher                                                               |
| ----------------- | ---------------------- | --------------------------------------------------------------------- |
| Actions           | H, W, G, W             | H, G, W: one weaken group covers hack and grow security               |
| Landing order     | enforced with delays   | no delays: all start together, and hack < grow < weaken in duration   |
| Batches in flight | depends on the variant | one, sized to the free RAM; the next starts after it has fully landed |

By the documentation's variants this is a **proto-batcher**: the next batch is launched only
when the previous one completes.[^wiki-proto] A **shotgun** batcher would launch as many
batches in parallel as possible,[^wiki-shotgun] and a **JIT** batcher would weave batches
between each other for RAM efficiency, at the cost of precise timing.[^wiki-jit] Neither is
implemented.

[^wiki-concept]: Bitburner documentation, hacking algorithms, "Concept"

[^wiki-proto]: Bitburner documentation, hacking algorithms, "Proto-batcher"

[^wiki-shotgun]: Bitburner documentation, hacking algorithms, "Shotgun Batcher"

[^wiki-jit]: Bitburner documentation, hacking algorithms, "Just-In-Time ("JIT") Batcher"
