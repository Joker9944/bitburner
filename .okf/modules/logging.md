---
type: Module
title: Logging
description: Fluent log entries, toasts and number formatting shared by all scripts.
resource: src/lib/logging/
tags: [library, logging]
status: stable
generated: { by: claude/opus-5-5, at: '2026-12-27T13:19:09Z' }
verified: [{ by: 'human:joker9944', at: '2026-12-27T13:46:35Z' }]
sources:
  - id: logger
    resource: src/lib/logging/Logger.ts
  - id: toaster
    resource: src/lib/logging/Toaster.ts
  - id: formatter
    resource: src/lib/logging/Formatter.ts
---

# Logger

`logger.<severity>().[terminal()].[withIdentifier(id)].[withFormat(fmt)].print(...args)`.
Prints `SEVERITY [id]: <formatted>` to the script log, or to the terminal with
`terminal()`. Without `withFormat`, arguments are joined with spaces. `spacer()` prints a
divider line.[^logger]

# Toaster

`toaster.<severity>(message, id?)` shows a 10 s in-game toast, prefixed with `[id]`.[^toaster]

# Formatter

Domain-named wrappers over `ns.format`.[^formatter]

| Method                   | Renders as                       |
| ------------------------ | -------------------------------- |
| `security`, `rep`, `exp` | `ns.format.number`               |
| `serverValue`            | `ns.format.number` with 2 digits |
| `money`                  | `$` + `ns.format.number`         |
| `ram`                    | `ns.format.ram` (input in GB)    |
| `percentage`             | `ns.format.percent` (input 0–1)  |

[^logger]: `src/lib/logging/Logger.ts`

[^toaster]: `src/lib/logging/Toaster.ts`

[^formatter]: `src/lib/logging/Formatter.ts`
