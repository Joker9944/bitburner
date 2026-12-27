export enum PortBreakerFiles {
	brutessh = 'BruteSSH.exe',
	ftpcrack = 'FTPCrack.exe',
	relaysmtp = 'relaySMTP.exe',
	httpworm = 'HTTPWorm.exe',
	sqlinject = 'SQLInject.exe',
}

export enum CommonArgs {
	maxHackPercentage = 'max-hack-percentage',
	maxThreads = 'max-threads',
	maxDepth = 'max-depth',
	watch = 'watch',
	sort = 'sort',
	limit = 'limit',
	hackPercentageSuggestion = 'hack-percentage-suggestion',
	growThreadSuggestion = 'grow-thread-suggestion',
	positional = '_',
}

export enum DaemonScripts {
	portCleanupDaemon = 'daemons/PortCleanupDaemon.ts',
	cnCBroadcasterDaemon = 'daemons/cnc/CnCBroadcasterDaemon.ts',
	r00terDaemon = 'daemons/R00terDaemon.ts',
	ramManagerDaemon = 'daemons/ram/RamManagerDaemon.ts',
	backd00rDaemon = 'daemons/Backd00rDaemon.ts',
}

export enum BatcherScripts {
	fluffer = 'bin/Fluffer.ts',
	batcher = 'bin/Batcher.ts',
	h4cker = 'bin/H4cker.ts',
}

export enum LaunchpadScripts {
	hack = 'launchpad/hack.ts',
	grow = 'launchpad/grow.ts',
	weaken = 'launchpad/weaken.ts',
}

export enum Security {
	hackIncrease = 0.002,
	growIncrease = 2 * 0.002,
}

export const ScriptCost = {
	hack: 1700,
	grow: 1750,
	weaken: 1750,
} as const

export enum PortIndex {
	ramMessagingClientIn = 1,
	ramMessagingServerIn = 2,
	cncBroadcasting = 3,
	cncMessaging = 4,
}

export enum PortCleanup {
	ramMessagingClientIn = PortIndex.ramMessagingClientIn,
	ramMessagingServerIn = PortIndex.ramMessagingServerIn,
	cncMessaging = PortIndex.cncMessaging,
}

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
