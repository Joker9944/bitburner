/**
 * Programs that open ports, in darkweb price order.
 */
export enum PortBreakerFiles {
	brutessh = 'BruteSSH.exe',
	ftpcrack = 'FTPCrack.exe',
	relaysmtp = 'relaySMTP.exe',
	httpworm = 'HTTPWorm.exe',
	sqlinject = 'SQLInject.exe',
}

/**
 * Flag names shared by several scripts.
 */
export enum CommonArgs {
	maxHackPercentage = 'max-hack-percentage',
	maxThreads = 'max-threads',
	maxDepth = 'max-depth',
	watch = 'watch',
	sort = 'sort',
	limit = 'limit',
	hackPercentageSuggestion = 'hack-percentage-suggestion',
	growThreadSuggestion = 'grow-thread-suggestion',
	/**
	 * Key under which `ns.flags` returns positional arguments.
	 */
	positional = '_',
}

/**
 * Daemons `commands/start` launches, in launch order.
 */
export enum DaemonScripts {
	portCleanupDaemon = 'daemons/PortCleanupDaemon.ts',
	cnCBroadcasterDaemon = 'daemons/cnc/CnCBroadcasterDaemon.ts',
	r00terDaemon = 'daemons/R00terDaemon.ts',
	ramManagerDaemon = 'daemons/ram/RamManagerDaemon.ts',
	backd00rDaemon = 'daemons/Backd00rDaemon.ts',
}

/**
 * Controller scripts.
 */
export enum BatcherScripts {
	fluffer = 'bin/Fluffer.ts',
	batcher = 'bin/Batcher.ts',
	h4cker = 'bin/H4cker.ts',
}

/**
 * Worker scripts, copied to every rooted server.
 */
export enum LaunchpadScripts {
	hack = 'launchpad/hack.ts',
	grow = 'launchpad/grow.ts',
	weaken = 'launchpad/weaken.ts',
}

/**
 * Security one thread adds to its target.
 */
export enum Security {
	hackIncrease = 0.002,
	growIncrease = 2 * 0.002,
}

/**
 * RAM per worker thread in MB, the allocation size of their reservations.
 */
export const scriptCost = {
	hack: 1700,
	grow: 1750,
	weaken: 1750,
} as const

/**
 * Netscript port of each channel. See `.okf/architecture/ports.md`.
 */
export enum PortIndex {
	/**
	 * RAM manager requests, from clients to the daemon.
	 */
	ramRequests = 1,
	/**
	 * RAM manager responses, from the daemon to clients.
	 */
	ramResponses = 2,
	cncBroadcasting = 3,
	cncMessaging = 4,
	/**
	 * Hardware manager requests, from clients to the daemon.
	 */
	hardwareRequests = 5,
	/**
	 * Hardware manager responses, from the daemon to clients.
	 */
	hardwareResponses = 6,
}

/**
 * Ports the port cleanup daemon watches.
 */
export enum PortCleanup {
	ramRequests = PortIndex.ramRequests,
	ramResponses = PortIndex.ramResponses,
	cncMessaging = PortIndex.cncMessaging,
	hardwareResponses = PortIndex.hardwareResponses,
}

/**
 * Servers the Backd00r daemon backdoors first: faction invitations and the BitNode exit.
 */
export enum BackdoorPropertyServers {
	csec = 'CSEC',
	niteSec = 'avmnite-02h',
	theBlackHand = 'I.I.I.I',
	bitRunners = 'run4theh111z',
	bitNode = 'w0r1d_d43m0n',
}

// multipliers to convert value to money
export enum MoneyValue {
	exp = 40,
}
