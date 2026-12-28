# Scripts

# Controllers

- [H4cker](h4cker.md) - per-target entry point: fluff, then batch.
- [Fluffer](fluffer.md) - preps a target to minimum security and maximum money.
- [Batcher](batcher.md) - HGW batches against a prepped target.
- [ExpGrinder](exp-grinder.md) - endless weaken rounds for hacking experience.

# Workers

- [Launchpad workers](launchpad.md) - single hack, grow or weaken calls.

# Daemons

- [RAM manager daemon](ram-manager-daemon.md) - lends network RAM as timed reservations.
- [Hardware manager daemon](hardware-manager-daemon.md) - hands out network RAM as claims planned by the clients.
- [CnC broadcaster daemon](cnc-broadcaster-daemon.md) - holds and broadcasts the global bounds.
- [Port cleanup daemon](port-cleanup-daemon.md) - drops stale messages from messaging ports.
- [R00ter daemon](r00ter-daemon.md) - roots servers and copies the workers onto them.
- [Backd00r daemon](backd00r-daemon.md) - installs backdoors, faction servers first.

# Terminal commands

## Operating the system

- [start](start.md) - launches all daemons.
- [shack-all](shack-all.md) - starts an H4cker per eligible server.
- [killall-batchers](killall-batchers.md) - kills every controller.
- [cnc](cnc.md) - shows or changes the bounds.
- [reservations](reservations.md) - prints the RAM manager's reservation table.
- [threads](threads.md) - prints lendable threads per server.

## Network and player

- [crawl](crawl.md) - network tree with rooting status, stats and server value.
- [freeall](freeall.md) - real RAM usage across rooted servers.
- [jump](jump.md) - connects the terminal to any server.
- [pathfinder](pathfinder.md) - prints the connect path to a server.
- [sbuy](sbuy.md) - buys TOR and port breakers.
- [infiltrations](infiltrations.md) - lists infiltration targets by reward.
- [Small commands](small-commands.md) - collect-lit, karma, print-port, sync, playground.
