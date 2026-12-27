import type { NS, Player, Server } from '@ns'
import { mockServer } from '/lib/mockServer'
import * as enums from '/lib/enums'

/**
 * Thread counts for one HGW batch: hack `hackPercentage` of max money, grow back to max money, weaken back to
 * minimum security.
 *
 * @remarks
 * Weaken also covers security that is already above minimum before the batch.
 *
 * @param hackPercentage - share of max money to hack, 0–1
 * @param cores - core count of the host running grow and weaken
 * @throws Error when the target can't be hacked at the current hacking level
 */
export function findBatcherThreadCounts(
	ns: NS,
	hackPercentage: number,
	player: Player,
	targetServer: Server,
	cores: number,
): ResultSetThreads {
	const targetServerPrediction = mockServer(targetServer)

	// hack
	const moneyPercentagePerHackThread = ns.hackAnalyze(targetServer.hostname)
	if (moneyPercentagePerHackThread === 0) {
		throw new Error('Server ' + targetServer.hostname + ' is not hackable')
	}
	const hackThreads = Math.ceil(hackPercentage / moneyPercentagePerHackThread)
	const hackSecurityIncrease = hackThreads * enums.Security.hackIncrease
	targetServerPrediction.hackDifficulty! += hackSecurityIncrease
	targetServerPrediction.moneyAvailable! -= targetServer.moneyMax! * moneyPercentagePerHackThread * hackThreads

	// grow
	const growThreads = ns.formulas.hacking.growThreads(targetServerPrediction, player, targetServer.moneyMax!, cores)
	const growSecurityIncrease = growThreads * enums.Security.growIncrease

	// weaken
	const securityDrift = targetServer.hackDifficulty! - targetServer.minDifficulty!
	const totalSecurityIncrease = hackSecurityIncrease + growSecurityIncrease
	const totalSecurityOffset = securityDrift + totalSecurityIncrease
	const weakenSecurityDecreaseByThread = ns.weakenAnalyze(1, cores)
	const weakenThreads = Math.ceil(totalSecurityOffset / weakenSecurityDecreaseByThread)

	return {
		totalSecurityIncrease: totalSecurityIncrease,
		threads: {
			hackThreadCount: hackThreads,
			growThreadCount: growThreads,
			weakenThreadCount: weakenThreads,
		},
	}
}

/**
 * Threads of one batch, and the security its hack and grow add before weaken removes it.
 */
export type ResultSetThreads = {
	threads: HGWThreads
	totalSecurityIncrease: number
}

export type HGWThreads = {
	hackThreadCount: number
	growThreadCount: number
	weakenThreadCount: number
}

export function calculateTotalThreads(threads: HGWThreads): number {
	return threads.hackThreadCount + threads.growThreadCount + threads.weakenThreadCount
}
