# Findings

Defects and questions found during the documentation pass. Temporary: delete once every entry is resolved.

Severity: **high** (breaks normal operation), **medium** (breaks a realistic case), **low** (edge case or cosmetic),
**question** (intent unclear, needs a decision).

| ID   | Severity | Status    | Summary                                                                           |
| ---- | -------- | --------- | --------------------------------------------------------------------------------- |
| F-01 | medium   | fixed     | H4cker and Fluffer reject every flag                                              |
| F-02 | high     | deferred  | A request that gets no RAM crashes the controller                                 |
| F-03 | medium   | deferred  | Thread budget ignores affinity                                                    |
| F-04 | medium   | fixed     | Hack-percentage search can return a negative percentage                           |
| F-05 | medium   | fixed     | `start` launches a second copy of every daemon                                    |
| F-06 | question | fixed     | Fully rejected reservation kills the controller instead of retrying               |
| F-07 | medium   | fixed     | `shack-all` picks targets above the hacking level, Batcher then throws            |
| F-08 | low      | fixed     | Stale response can be consumed by the next instance with the same identifier      |
| F-09 | low      | fixed     | `Logger.print` without a format prints only the first argument                    |
| F-10 | question | fixed     | Batcher's `--max-hack-percentage` is overwritten on the first refresh             |
| F-11 | question | fixed     | `bounds.maxThreads` is a leftover only Fluffer still reads                        |
| F-12 | low      | fixed     | `freeall` prints total RAM as used RAM                                            |
| F-13 | low      | fixed     | RAM manager continues after logging a request without data                        |
| F-14 | low      | won't fix | RAM manager's free RAM ignores scripts it doesn't know about                      |
| F-15 | low      | fixed     | `Toaster` silences a type error with `@ts-ignore`                                 |
| F-16 | medium   | deferred  | Weaken and grow are pinned to home instead of being sized per host                |
| F-17 | low      | fixed     | R00ter counts a server as rooted even when `nuke` fails                           |
| F-18 | low      | fixed     | Backd00r never counts its own backdoors, so it never finishes                     |
| F-19 | medium   | fixed     | `jump` and `pathfinder` throw unless you are on home or an ancestor of the target |
| F-20 | medium   | fixed     | ExpGrinder relaunches before the previous round's threads have exited             |
| F-21 | low      | fixed     | ExpGrinder's autocomplete offers no servers                                       |
| F-22 | medium   | fixed     | `crawl` throws on rooted money servers above the hacking level                    |
| F-23 | medium   | fixed     | `infiltrations` reads a private field and overruns short lists                    |
| F-24 | low      | fixed     | `findExpCost` mixes up multipliers and returns an arbitrary exp in the level      |
| F-25 | low      | won't fix | `playground` throws when no `bin/` script runs on home                            |
| F-26 | low      | fixed     | `crawl --watch` never refreshes the tree, level or port breaker count             |
| F-27 | low      | fixed     | `threads` and `reservations` share one RAM client identifier                      |
| F-28 | low      | fixed     | RAM port names say the opposite of what the ports carry                           |

## F-01: H4cker and Fluffer reject every flag

- **Where:** `src/bin/H4cker.ts:20`, `src/bin/Fluffer.ts:27`
- **Observed:** both parse `ns.flags([])`. `ns.flags` is non-permissive (`Flags(ctx, false)` in the game's
  `src/NetscriptFunctions.ts:1485`) and throws on any unknown flag. `run bin/H4cker.ts n00dles --max-hack-percentage 0.5`
  dies before Batcher sees the flag, although H4cker's autocomplete offers it.
- **Intended:** H4cker passes Batcher's flags through.

## F-02: A request that gets no RAM crashes the controller

- **Where:** `src/daemons/ram/RamManagerDaemon.ts:75`, `src/daemons/ram/execReservations.ts:12`,
  `src/daemons/ram/RamMessageType.ts:42`, used from `src/bin/Batcher.ts:146-163`, `src/bin/Fluffer.ts:193-204`
- **Observed:** the manager only adds a key for a request that got at least one allotment. If e.g. `weaken` gets
  nothing but `grow` does, `reservations.weaken` is `undefined`: `execReservations` throws (`for…of undefined`) and
  `calculateTotalTickets([])` throws too (`reduce` without an initial value). Likely when home is full and weaken/grow
  are pinned to home (cores > 1), so with many H4ckers.
- **Intended:** a partially filled batch is either shrunk to what was granted or retried.
- **Deferred:** with F-16; partial grants mostly come from the pin-to-home workaround.

## F-03: Thread budget ignores affinity

- **Where:** `src/daemons/ram/IpcRamClient.ts:51`, used by `src/bin/Batcher.ts:270`, `src/bin/Fluffer.ts:254`
- **Observed:** the budget is all free RAM on the network, but weaken and grow are pinned to `home` when it has more
  than one core. The reservation then comes back smaller than calculated, Batcher renews it on every batch
  ("Forced to renew reservations"), and the partial result feeds F-02.
- **Intended:** the budget reflects where the threads are actually allowed to run.
- **Deferred:** with F-16, which removes the pinning that causes it.

## F-04: Hack-percentage search can return a negative percentage

- **Where:** `src/lib/formulas/findBatcherHackingPercentage.ts:50-64`
- **Observed:** `searchLow` keeps subtracting 1 % until the batch fits. If even a near-zero batch (weaken for the
  current drift + 1 hack + its grow) exceeds the budget, it continues below 0. Negative hack threads lower the total,
  so it ends with a negative percentage and negative thread counts.
- **Intended:** stop at the smallest valid batch, or report that the budget is too small.

## F-05: `start` launches a second copy of every daemon

- **Where:** `src/commands/start.ts:7`
- **Observed:** `preventDuplicates` defaults to `false` (`NetscriptDefinitions.d.ts:338`), so a second `start` runs
  two RAM managers, two CnC daemons and so on, all reading the same ports.
- **Intended:** each daemon runs exactly once.

## F-06: Fully rejected reservation kills the controller instead of retrying

- **Where:** `src/daemons/ram/IpcRamClient.ts:34`
- **Observed:** `reserveThreads` throws `Reservation got rejected` when nothing fits, which ends H4cker.
- **Decided:** the controller dies, but loudly: a clear error naming the target and the rejected request, and an
  error toast.

## F-07: `shack-all` picks targets above the hacking level, Batcher then throws

- **Where:** `src/commands/shack-all.ts:13-18`, `src/lib/formulas/findBatcherThreadCounts.ts:16`
- **Observed:** the filter checks root access, money and growth but not `requiredHackingSkill`. Fluffer works (weaken
  and grow need no level), then Batcher throws `Server … is not hackable` because `hackAnalyze` returns 0.
- **Intended:** only targets the player can hack.

## F-08: Stale response can be consumed by the next instance with the same identifier

- **Where:** `src/lib/ipc/messaging/IpcMessagingClient.ts:51`
- **Observed:** responses are matched by recipient identifier only, not by `messageId`. If a controller dies with a
  request in flight and is restarted within the cleanup window (10–20 s), the new instance reads the old response,
  e.g. `OK` where it expects reservations.
- **Intended:** a response is only accepted for the request that caused it.

## F-09: `Logger.print` without a format prints only the first argument

- **Where:** `src/lib/logging/Logger.ts:88`, `:112`
- **Observed:** `defaultFormat(args)` passes the array as one rest argument, so the generated format is always a
  single `%s`. No current call site passes more than one argument without `withFormat`.
- **Intended:** all arguments joined with spaces.

## F-10: Batcher's `--max-hack-percentage` is overwritten on the first refresh

- **Where:** `src/bin/Batcher.ts:280-283`
- **Observed:** the first loop iteration replaces the flag value with `bounds.maxHackPercentage`.
- **Decided:** drop the flag from Batcher and H4cker; the CnC bound is the only source.

## F-11: `bounds.maxThreads` is a leftover only Fluffer still reads

- **Where:** `src/bin/Fluffer.ts:256`, `src/daemons/cnc/Bounds.ts`, `src/commands/cnc.ts`
- **Observed:** left over from when Fluffer and Batcher shared one codebase. Batcher derives its own budget.
- **Decided:** drop `maxThreads` from the bounds, the CnC daemon and `cnc`. Fluffer uses all lendable threads.

## F-12: `freeall` prints total RAM as used RAM

- **Where:** `src/commands/freeall.ts:21`
- **Observed:** `ramUsedFormated = formatter.ram(ramTotal)`.
- **Intended:** `formatter.ram(ramUsed)`.

## F-13: RAM manager continues after logging a request without data

- **Where:** `src/daemons/ram/RamManagerDaemon.ts:65-70`, `:104-108`
- **Observed:** a missing payload is logged, then used anyway, and the daemon throws.
- **Intended:** answer with an error and keep running.

## F-14: RAM manager's free RAM ignores scripts it doesn't know about

- **Where:** `src/daemons/ram/RamManagerDaemon.ts:270`
- **Observed:** free RAM is `maxRam − reservations`. Scripts outside `daemons/` and `bin/` that weren't started on a
  reservation (terminal commands, manual runs) are invisible, so `exec` can fail on RAM the manager believes is free.
  Partly offset by the 20 GB `player` reservation on home.
- **Resolution:** won't fix. The 20 GB `player` reservation on home is the buffer for scripts the manager doesn't
  know about.

## F-15: `Toaster` silences a type error with `@ts-ignore`

- **Where:** `src/lib/logging/Toaster.ts:59-62`
- **Observed:** `severity.toLowerCase()` is a `string`, while `ns.toast` takes the `ToastVariant` literal union.
- **Intended:** a typed mapping from `Severity` to `ToastVariant` and no `@ts-ignore`.

## F-16: Weaken and grow are pinned to home instead of being sized per host

- **Where:** `src/bin/Batcher.ts:300`, `:311`, `src/bin/Fluffer.ts:85`, `:176`, `src/lib/formulas/findBatcherThreadCounts.ts`
- **Observed:** thread counts use home's core count. Cores change a thread's strength, not its duration, so threads
  off home under-deliver and the target drifts. The workaround pins weaken and grow to home whenever it has more than
  one core, which forces every batch into home's RAM and is the main source of F-02 and F-03.
- **Intended:** size weaken and grow per reservation, using the core count of the host each reservation lands on.
- **Deferred:** to a later branch; the pin-to-home workaround stays for now.

## F-17: R00ter counts a server as rooted even when `nuke` fails

- **Where:** `src/daemons/R00terDaemon.ts:100-101`
- **Observed:** since 3.0, `nuke` returns `false` instead of throwing (`NetscriptDefinitions.d.ts:8385`). The return
  value is ignored and `rootedServersCount` is incremented anyway. A failed server is retried and counted again, so the
  loop can end with `Rooted all servers` while some are not.
- **Intended:** count only successful nukes, or recount from `hasAdminRights`.

## F-18: Backd00r never counts its own backdoors, so it never finishes

- **Where:** `src/daemons/Backd00rDaemon.ts:44`, `:77-85`
- **Observed:** `backdooredServersCount` is set once in the constructor and never incremented. After the last backdoor
  the daemon sleeps in 10 s steps forever and never shows its success message.
- **Intended:** exit with `Installed a backdoor on all servers` once done.

## F-19: `jump` and `pathfinder` throw unless you are on home or an ancestor of the target

- **Where:** `src/commands/jump.ts:25`, `src/commands/pathfinder.ts:24`, `src/lib/NetNode.ts:56-66`
- **Observed:** the tree is built from `home`, and `searchPathUp(origin)` only walks from the target towards the root.
  If the current server is on another branch, it reaches the root without meeting `origin` and throws
  `searchPathDown not implemented yet`.
- **Intended:** path from anywhere, e.g. via the common ancestor (up from origin, down to target).

## F-20: ExpGrinder relaunches before the previous round's threads have exited

- **Where:** `src/bin/ExpGrinder.ts:109`
- **Observed:** sleeps exactly the weaken time, while Fluffer and Batcher add 200 ms. The next `exec` lands on the same
  reserved RAM while the previous weaken threads may still be running, so some fail to start ("Reservation mismatch").
- **Intended:** wait until the previous round has finished, like the other controllers.

## F-21: ExpGrinder's autocomplete offers no servers

- **Where:** `src/bin/ExpGrinder.ts:20-23`
- **Observed:** returns `[]` although the script takes a target hostname.
- **Intended:** `[...data.servers]`, as in the other controllers.

## F-22: `crawl` throws on rooted money servers above the hacking level

- **Where:** `src/commands/crawl.ts:130-143`, `src/lib/formulas/findBatcherThreadCounts.ts:16`
- **Observed:** the hacking line builds an `HGWFormulasCalculator` for every rooted server with money. If the hacking
  level is below the server's requirement, `hackAnalyze` is 0 and the calculation throws, ending the crawl. Same
  cause as F-07.
- **Intended:** skip the hacking line for servers that can't be hacked yet.

## F-23: `infiltrations` reads a private field and overruns short lists

- **Where:** `src/commands/infiltrations.ts:106-108`, `:72-74`
- **Observed:** clearance level is read from `location.infiltrationData`, which isn't part of the API. 3.0.2 exposes it
  as `InfiltrationLocation.maxClearanceLevel`. The print loop also runs to `--limit` without checking the list
  length, so fewer matches than the limit throws on `undefined`.
- **Intended:** use `maxClearanceLevel`, print at most the number of matches.

## F-24: `findExpCost` mixes up multipliers and returns an arbitrary exp in the level

- **Where:** `src/lib/formulas/findExpCost.ts:11-13`, `:27-35`
- **Observed:** `calculateExp` gets the hacking _exp_ multiplier where it takes the _skill_ multiplier. The binary
  search returns the first exp it hits that maps to the level, not the minimum exp for it. `calculateExp` with the skill
  multiplier already answers the question directly.
- **Intended:** `formulas.skills.calculateExp(level, skillMult)`.

## F-25: `playground` throws when no `bin/` script runs on home

- **Where:** `src/playground.ts:8-13`
- **Observed:** `reduce` without an initial value on an empty list.
- **Resolution:** won't fix. The playground is scratch space; its content is disposable.

## F-26: `crawl --watch` never refreshes the tree, level or port breaker count

- **Where:** `src/commands/crawl.ts:44-50`, `:76-77`
- **Observed:** the tree and the printer are built once. Server stats refresh, but newly purchased servers, the hacking
  level and owned port breakers stay as they were at start, so the rootable markers go stale.
- **Intended:** rebuild both per refresh.

## F-27: `threads` and `reservations` share one RAM client identifier

- **Where:** `src/commands/threads.ts:5`, `src/commands/reservations.ts:6`
- **Observed:** both use `command-threads`. Run together, one can read the other's response (see F-08).
- **Intended:** one identifier per command.

## F-28: RAM port names say the opposite of what the ports carry

- **Where:** `src/lib/enums.ts:52-55`, `src/daemons/ram/IpcRamClient.ts:10-16`, `src/daemons/ram/RamManagerDaemon.ts:33-38`
- **Observed:** clients write requests to port 1 (`ramMessagingClientIn`) and read responses from port 2
  (`ramMessagingServerIn`). The daemon reads 1 and writes 2. Each name describes the side that does _not_ read the
  port. The wiring is consistent, so it works, but the names mislead.
- **Intended:** rename to match the traffic, e.g. `ramRequests` / `ramResponses`.
