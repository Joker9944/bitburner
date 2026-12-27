---
type: Script
title: Launchpad workers
description: Three minimal scripts that each perform one hack, grow or weaken call against a target.
resource: src/launchpad/
tags: [worker, hacking]
status: stable
generated: { by: claude/opus-5-5, at: '2026-12-27T13:19:09Z' }
verified: [{ by: 'human:joker9944', at: '2026-12-27T13:46:35Z' }]
sources:
  - id: launchpad
    resource: src/launchpad/
  - id: enums
    resource: src/lib/enums.ts
---

# Overview

`launchpad/hack.ts`, `launchpad/grow.ts` and `launchpad/weaken.ts` each await a single
`ns.hack` / `ns.grow` / `ns.weaken` on `args[0]` and exit. Controllers start them with
`ns.exec` on reserved RAM, with the thread count of the
[reservation](/glossary/reservation.md).[^launchpad]

# RAM cost

Kept minimal on purpose, so the cost per thread is the base script cost plus one call.
These values are hard-coded in `scriptCost` and used as the
[allocation size](/glossary/reservation.md).[^enums]

| Script | GB per thread | `scriptCost` |
| ------ | ------------- | ------------ |
| hack   | 1.70          | 1700         |
| grow   | 1.75          | 1750         |
| weaken | 1.75          | 1750         |

[^launchpad]: `src/launchpad/*.ts`

[^enums]: `scriptCost` and `LaunchpadScripts` in `src/lib/enums.ts`
