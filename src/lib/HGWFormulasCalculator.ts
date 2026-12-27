import type { NS, Player, Server } from '@ns'
import { findBatcherHackingPercentage } from '/lib/formulas/findBatcherHackingPercentage'
import type { ResultSetThreads } from '/lib/formulas/findBatcherThreadCounts'
import { calculateTotalThreads, findBatcherThreadCounts } from '/lib/formulas/findBatcherThreadCounts'

/**
 * Batch calculations for one target: thread counts per hack percentage, batch duration and yield.
 *
 * @remarks
 * A hack percentage is the share of the target's max money one batch hacks, 0–1.
 * Works on snapshots of player, home and target; results are cached per hack percentage until `update`.
 */
export class HGWFormulasCalculator {
	private readonly _ns: NS

	// Used to speedup consecutive searches since we know a number that was close on last calculation
	private _hackPercentageSuggestion: number

	// The maximum amount we want to hack
	private _maxHackPercentage: number

	// Caching to reduce calculations
	private _player: Player
	private _homeServer: Server
	private _targetServer: Server
	private readonly _resultCache: Map<number, ResultSetThreads> = new Map()
	private _maxMoneyGain?: number
	private _maxHackExpGain?: number
	private _hgwWait?: number

	constructor(ns: NS, targetServer: Server, maxHackPercentage: number, hackPercentageSuggestion: number) {
		this._ns = ns

		this._hackPercentageSuggestion = hackPercentageSuggestion

		this._maxHackPercentage = maxHackPercentage

		this._player = ns.getPlayer()
		this._homeServer = ns.getServer('home')
		this._targetServer = targetServer
	}

	// Main calculator functions

	/**
	 * Largest hack percentage whose batch needs at most `targetThreadCount` threads, capped at `maxHackPercentage`.
	 * Without a thread count, returns `maxHackPercentage`.
	 *
	 * @remarks
	 * The search starts just above the last result, which keeps repeated searches short.
	 *
	 * @throws Error when even a batch with one hack thread exceeds `targetThreadCount`
	 */
	findHackingPercentage(targetThreadCount?: number): number {
		if (targetThreadCount === undefined) {
			return this._maxHackPercentage
		}
		const cachedResult = Array.from(this._resultCache.entries()).find(
			(entry) => calculateTotalThreads(entry[1].threads) === targetThreadCount,
		)
		if (cachedResult !== undefined) {
			return cachedResult[0]
		}
		// We tage the cached suggestion or the max, whichever is smaller
		const percentageSuggestion = Math.min(this._hackPercentageSuggestion + 0.1, this._maxHackPercentage)
		// We do not have a cached result for this thread count
		const result = findBatcherHackingPercentage(
			this._ns,
			targetThreadCount,
			percentageSuggestion,
			this._player,
			this._targetServer,
			this._homeServer.cpuCores,
		)
		this._resultCache.set(result.percentage, result.threadResult)
		if (result.percentage > this._maxHackPercentage) {
			// Result was larger than max so we return max
			return this._maxHackPercentage
		} else {
			// Result was smaller than max so we return result and setup suggestions for next run
			this._hackPercentageSuggestion = result.percentage
			return result.percentage
		}
	}

	/**
	 * Thread counts for one batch at `hackPercentage`, by default `maxHackPercentage`.
	 *
	 * @throws Error when the target can't be hacked at the current hacking level
	 */
	findThreadCounts(hackPercentage?: number): ResultSetThreads {
		if (hackPercentage === undefined) {
			hackPercentage = this._maxHackPercentage
		}
		const cachedEntry = this._resultCache.get(hackPercentage)
		if (cachedEntry !== undefined) {
			return cachedEntry
		}
		const result = findBatcherThreadCounts(
			this._ns,
			hackPercentage,
			this._player,
			this._targetServer,
			this._homeServer.cpuCores,
		)
		this._hackPercentageSuggestion = hackPercentage
		this._resultCache.set(hackPercentage, result)
		return result
	}

	// Auxiliary calculator functions

	calculateTotalThreads(hackPercentage?: number): number {
		return calculateTotalThreads(this.findThreadCounts(hackPercentage).threads)
	}

	/**
	 * Threads used per second: the threads of one batch over its duration.
	 */
	calculateTUPS(hackPercentage?: number): number {
		return calculateTotalThreads(this.findThreadCounts(hackPercentage).threads) / (this.determineHWGWait() / 1000)
	}

	/**
	 * Money one batch hacks, based on the target's max money.
	 */
	calculateMoneyGain(hackPercentage?: number): number {
		if (hackPercentage !== undefined) {
			const moneyPerThread = this._ns.hackAnalyze(this._targetServer.hostname) * this._targetServer.moneyMax!
			return this.findThreadCounts(hackPercentage).threads.hackThreadCount * moneyPerThread
		}
		if (this._maxMoneyGain === undefined) {
			const moneyPerThread = this._ns.hackAnalyze(this._targetServer.hostname) * this._targetServer.moneyMax!
			this._maxMoneyGain = this.findThreadCounts().threads.hackThreadCount * moneyPerThread
		}
		return this._maxMoneyGain
	}

	calculateMoneyPerSecond(hackPercentage?: number): number {
		return this.calculateMoneyGain(hackPercentage) / (this.determineHWGWait() / 1000)
	}

	/**
	 * Hacking exp one batch earns: every hack, grow and weaken thread earns the same exp.
	 */
	calculateHackExpGain(hackPercentage?: number): number {
		if (hackPercentage !== undefined) {
			const expPerThread = this._ns.formulas.hacking.hackExp(this._targetServer, this._player)
			return calculateTotalThreads(this.findThreadCounts(hackPercentage).threads) * expPerThread
		}
		if (this._maxHackExpGain === undefined) {
			const expPerThread = this._ns.formulas.hacking.hackExp(this._targetServer, this._player)
			this._maxHackExpGain = calculateTotalThreads(this.findThreadCounts().threads) * expPerThread
		}
		return this._maxHackExpGain
	}

	calculateHackExpPerSecond(hackPercentage?: number): number {
		return this.calculateHackExpGain(hackPercentage) / (this.determineHWGWait() / 1000)
	}

	/**
	 * Duration of one batch in ms: the longest of hack, grow and weaken time plus 200 ms, so every worker has
	 * finished before the next batch starts.
	 */
	determineHWGWait(): number {
		if (this._hgwWait === undefined) {
			this._hgwWait =
				Math.max(
					this._ns.formulas.hacking.hackTime(this._targetServer, this._player),
					this._ns.formulas.hacking.growTime(this._targetServer, this._player),
					this._ns.formulas.hacking.weakenTime(this._targetServer, this._player),
				) + 200
		}
		return this._hgwWait
	}

	// Accessor functions

	/**
	 * Upper bound for the hack percentage, 0–1. Setting it drops the cached yields at the old bound.
	 */
	get maxHackPercentage(): number {
		return this._maxHackPercentage
	}

	set maxHackPercentage(maxHackPercentage: number) {
		// Trash cached old max results
		this._maxMoneyGain = undefined
		this._maxHackExpGain = undefined
		this._maxHackPercentage = maxHackPercentage
	}

	public get player() {
		return this._player
	}

	public get homeServer() {
		return this._homeServer
	}

	public get targetServer() {
		return this._targetServer
	}

	// Update functions

	/**
	 * Retakes the snapshots and drops every cached result. Call after each batch.
	 */
	update(): void {
		this._player = this._ns.getPlayer()
		this._homeServer = this._ns.getServer('home')
		this._targetServer = this._ns.getServer(this._targetServer.hostname)
		this._clear()
	}

	private _clear(): void {
		this._resultCache.clear()
		this._maxMoneyGain = undefined
		this._maxHackExpGain = undefined
		this._hgwWait = undefined
	}
}
