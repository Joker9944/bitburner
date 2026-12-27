import type { NS, Player, Server } from '@ns'
import type { ResultSetThreads } from '/lib/formulas/findBatcherThreadCounts'
import { calculateTotalThreads, findBatcherThreadCounts } from '/lib/formulas/findBatcherThreadCounts'

/**
 * Finds the largest hack percentage whose HGW batch fits a thread budget.
 *
 * @remarks
 * Walks down from `percentageSuggestion` in steps of 0.01 until the batch fits, up until it no longer fits, then
 * down in steps of 0.0001 until it fits again. The percentage is floored to four decimals, but never below what one
 * hack thread takes.
 *
 * @param targetThreadCount - thread budget of one batch
 * @param percentageSuggestion - where the search starts, 0–1
 * @param cores - core count of the host running grow and weaken
 * @throws Error when even a batch with one hack thread exceeds the budget
 */
export function findBatcherHackingPercentage(
	ns: NS,
	targetThreadCount: number,
	percentageSuggestion: number,
	player: Player,
	target: Server,
	cores: number,
): ResultSetHackingPercentage {
	const searchImprecise = 0.01
	const searchPrecise = 0.0001
	const minPercentage = ns.hackAnalyze(target.hostname)

	const low = searchLow(ns, targetThreadCount, percentageSuggestion, searchImprecise, minPercentage, player, target, cores)
	const high = searchHigh(ns, targetThreadCount, low.percentage, searchImprecise, player, target, cores)
	const result = searchLow(ns, targetThreadCount, high.percentage, searchPrecise, minPercentage, player, target, cores)
	result.percentage = Math.max(floor(result.percentage, 4), minPercentage)
	return result
}

function floor(n: number, decimalPlace = 2): number {
	const multiplier = Math.pow(10, decimalPlace)
	return Math.floor(n * multiplier) / multiplier
}

type ResultSetHackingPercentage = {
	percentage: number
	threadResult: ResultSetThreads
}

function searchHigh(
	ns: NS,
	targetThreadCount: number,
	percentage: number,
	increase: number,
	player: Player,
	target: Server,
	cores: number,
): ResultSetHackingPercentage {
	const result = findBatcherThreadCounts(ns, percentage, player, target, cores)
	if (calculateTotalThreads(result.threads) >= targetThreadCount) {
		return { percentage: percentage, threadResult: result }
	} else {
		return searchHigh(ns, targetThreadCount, percentage + increase, increase, player, target, cores)
	}
}

function searchLow(
	ns: NS,
	targetThreadCount: number,
	percentage: number,
	decrease: number,
	minPercentage: number,
	player: Player,
	target: Server,
	cores: number,
): ResultSetHackingPercentage {
	let current = Math.max(percentage, minPercentage)
	let result = findBatcherThreadCounts(ns, current, player, target, cores)
	while (calculateTotalThreads(result.threads) > targetThreadCount) {
		if (current <= minPercentage) {
			throw new Error('Thread budget ' + targetThreadCount + ' is too small for one batch against ' + target.hostname)
		}
		current = Math.max(current - decrease, minPercentage)
		result = findBatcherThreadCounts(ns, current, player, target, cores)
	}
	return { percentage: current, threadResult: result }
}
