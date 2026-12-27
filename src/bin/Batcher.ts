import type { AutocompleteData, NS } from '@ns'
import { Logger } from '/lib/logging/Logger'
import { Toaster } from '/lib/logging/Toaster'
import { HGWFormulasCalculator } from '/lib/HGWFormulasCalculator'
import type { IpcRamClient } from '/daemons/ram/IpcRamClient'
import { createRamClient } from '/daemons/ram/IpcRamClient'
import type { ReservationsByKey } from '/daemons/ram/RamMessageType'
import { calculateTotalTickets } from '/daemons/ram/RamMessageType'
import { execReservations } from '/daemons/ram/execReservations'
import type { IpcBroadcastClient } from '/lib/ipc/broadcast/IpcBroadcastClient'
import { createBroadcastClient } from '/lib/ipc/broadcast/IpcBroadcastClient'
import type { Bounds } from '/daemons/cnc/Bounds'
import { runningHackingScripts } from '/lib/runningHackingScripts'
import type { HGWThreads } from '/lib/formulas/findBatcherThreadCounts'
import { calculateTotalThreads } from '/lib/formulas/findBatcherThreadCounts'
import { positionalArgument } from '/lib/positionalArgument'
import type { ArgsSchema } from '/lib/ArgsSchema'
import * as enums from '/lib/enums'
import { Formatter } from '/lib/logging/Formatter'

const identifierPrefix = 'batcher-'
const refreshPeriod = 60000

enum Args {
	hackPercentageSuggestion = 'hack-percentage-suggestion',
}

/**
 * Flags of Batcher, also accepted by H4cker, which runs Batcher in-process.
 *
 * @remarks
 * `--max-hack-percentage` (0–1) is the cap until the first refresh replaces it with the CnC bound.
 * `--hack-percentage-suggestion` (0–1) seeds the first hack percentage search.
 */
export const argsSchema = [
	[enums.CommonArgs.maxHackPercentage, 0.3],
	[Args.hackPercentageSuggestion, 0.2],
] as ArgsSchema

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function autocomplete(data: AutocompleteData, args: string[]): unknown {
	data.flags(argsSchema)
	return [...data.servers]
}

/**
 * Runs HGW batches against a prepped target forever, one batch in flight at a time.
 *
 * `run bin/Batcher.ts <target> [--max-hack-percentage 0.3] [--hack-percentage-suggestion 0.2]`
 *
 * @remarks
 * Every 60 s it reloads the bounds and the thread budget, picks the largest hack percentage that fits, and renews its
 * reservations as `batcher-<target>`. Reservations are also renewed early when the thread counts no longer match
 * them. Logs and toasts money or security drift after each batch.
 * See `.okf/scripts/batcher.md`.
 */
export async function main(ns: NS): Promise<void> {
	ns.disableLog('ALL')

	const args = ns.flags(argsSchema)
	const maxHackPercentage = args[enums.CommonArgs.maxHackPercentage] as number
	const hackPercentageSuggestion = args[Args.hackPercentageSuggestion] as number
	const targetServerHostname = positionalArgument(args, 0, 'n00dles') as string

	await new Batcher(ns, targetServerHostname, maxHackPercentage, hackPercentageSuggestion).main()
}

class Batcher {
	private readonly _ns: NS

	private readonly _formatter: Formatter
	private readonly _logger: Logger
	private readonly _toaster: Toaster

	private readonly _calculator: HGWFormulasCalculator
	private readonly _ramClient: IpcRamClient
	private readonly _cncClient: IpcBroadcastClient<Bounds>

	private _maxThreads = 0
	private _reservations: ReservationsByKey = {}
	private _reservedThreadsTotal = 0
	private _hackPercentage = 0
	private _lastRefresh = -refreshPeriod - 1
	private _batch = 1

	constructor(ns: NS, targetServerHostname: string, maxHackPercentage: number, hackPercentageSuggestion: number) {
		this._ns = ns

		this._formatter = new Formatter(ns)
		this._logger = new Logger(ns)
		this._toaster = new Toaster(ns)

		this._calculator = new HGWFormulasCalculator(
			ns,
			ns.getServer(targetServerHostname),
			maxHackPercentage,
			hackPercentageSuggestion,
		)
		this._ramClient = createRamClient(ns, identifierPrefix + targetServerHostname)
		this._cncClient = createBroadcastClient(ns, enums.PortIndex.cncBroadcasting)
	}

	async main(): Promise<void> {
		await runningHackingScripts(this._ns, this._calculator.targetServer.hostname)
		// noinspection InfiniteLoopJS
		while (true) {
			const now = new Date().getTime()
			const refresh = now > this._lastRefresh + refreshPeriod
			const batchDuration = this._calculator.determineHWGWait()

			if (refresh) {
				// Refresh bounds
				await this.refreshMaxHackPercentage()
				await this.refreshMaxThreads()
				this.refreshHackPercentage()

				this._logger
					.info()
					.withFormat('  Max: T %s | H%% %s')
					.print(this._maxThreads, this._formatter.percentage(this._calculator.maxHackPercentage))
				this._logger
					.info()
					.withFormat('Stats: %s / sec, %s hack exp / sec')
					.print(
						this._formatter.money(this._calculator.calculateMoneyPerSecond(this._hackPercentage)),
						this._formatter.exp(this._calculator.calculateHackExpPerSecond(this._hackPercentage)),
					)
				this._logger.spacer()

				this._lastRefresh = now
			}

			let calculatedThreadsResults = this._calculator.findThreadCounts(this._hackPercentage)
			let calculatedThreadsTotal = calculateTotalThreads(calculatedThreadsResults.threads)
			const calculationReservationMismatch = calculatedThreadsTotal !== this._reservedThreadsTotal

			if (refresh || calculationReservationMismatch) {
				// Refresh reservations
				if (!refresh && calculationReservationMismatch) {
					this._logger
						.warn()
						.withIdentifier(this._batch)
						.withFormat('Forced to renew reservations C %s ≠ R %s')
						.print(calculatedThreadsTotal, this._reservedThreadsTotal)
					this.refreshHackPercentage()
					calculatedThreadsResults = this._calculator.findThreadCounts(this._hackPercentage)
					calculatedThreadsTotal = calculateTotalThreads(calculatedThreadsResults.threads)
				}
				await this.reserveThreads(batchDuration, calculatedThreadsResults.threads)
			}

			if (calculatedThreadsResults.totalSecurityIncrease > 100 - this._calculator.targetServer.minDifficulty!) {
				this._logger
					.warn()
					.withIdentifier(this._batch)
					.withFormat('Hitting max security %s / %s')
					.print(
						this._formatter.security(calculatedThreadsResults.totalSecurityIncrease),
						this._formatter.security(100 - this._calculator.targetServer.minDifficulty!),
					)
				this._toaster.warn('Hitting max security', this._calculator.targetServer.hostname)
			}

			const startedThreadsWeaken = execReservations(
				this._ns,
				this._reservations.weaken,
				enums.LaunchpadScripts.weaken,
				this._calculator.targetServer.hostname,
			)
			const startedThreadsGrow = execReservations(
				this._ns,
				this._reservations.grow,
				enums.LaunchpadScripts.grow,
				this._calculator.targetServer.hostname,
			)
			const startedThreadsHack = execReservations(
				this._ns,
				this._reservations.hack,
				enums.LaunchpadScripts.hack,
				this._calculator.targetServer.hostname,
			)
			const startedThreadsTotal = startedThreadsWeaken + startedThreadsGrow + startedThreadsHack

			if (startedThreadsTotal !== calculatedThreadsTotal) {
				this._logger
					.error()
					.withIdentifier(this._batch)
					.withFormat('Started threads do not match calculated total threads %s ≠ %s')
					.print(startedThreadsTotal, calculatedThreadsTotal)
				this._logger
					.error()
					.withIdentifier(this._batch)
					.withFormat('H S %s C %s R %s | G S %s C %s R %s | W S %s C %s R %s')
					.print(
						startedThreadsHack,
						calculatedThreadsResults.threads.hackThreadCount,
						calculateTotalTickets(this._reservations.hack),
						startedThreadsGrow,
						calculatedThreadsResults.threads.growThreadCount,
						calculateTotalTickets(this._reservations.grow),
						startedThreadsWeaken,
						calculatedThreadsResults.threads.weakenThreadCount,
						calculateTotalTickets(this._reservations.weaken),
					)
				this._toaster.error('Started thread mismatch', this._calculator.targetServer.hostname)
			}

			if (startedThreadsTotal !== this._reservedThreadsTotal) {
				this._logger
					.error()
					.withIdentifier(this._batch)
					.withFormat('Started threads do not match reserved threads %s ≠ %s')
					.print(startedThreadsTotal, this._reservedThreadsTotal)
				this._toaster.error('Reservation mismatch', this._calculator.targetServer.hostname)
			}

			this._logger
				.info()
				.withIdentifier(this._batch)
				.withFormat('Calc: H %s | G %s | W %s | T %s | H%% %s')
				.print(
					calculatedThreadsResults.threads.hackThreadCount,
					calculatedThreadsResults.threads.growThreadCount,
					calculatedThreadsResults.threads.weakenThreadCount,
					calculatedThreadsTotal,
					this._formatter.percentage(this._hackPercentage),
				)
			this._logger
				.info()
				.withIdentifier(this._batch)
				.withFormat(' Acc: H %s | G %s | W %s | T %s | R %s')
				.print(
					startedThreadsHack,
					startedThreadsGrow,
					startedThreadsWeaken,
					startedThreadsTotal,
					this._reservedThreadsTotal,
				)
			this._logger
				.info()
				.withIdentifier(this._batch)
				.withFormat('Duration %s')
				.print(this._ns.format.time(batchDuration, true))
			await this._ns.sleep(batchDuration)

			this._calculator.update()

			if (this._calculator.targetServer.moneyAvailable! < this._calculator.targetServer.moneyMax! * 0.5) {
				this._logger
					.warn()
					.withIdentifier(this._batch)
					.withFormat('Encountering heavy money drift %s < %s')
					.print(
						this._formatter.money(this._calculator.targetServer.moneyAvailable!),
						this._formatter.money(this._calculator.targetServer.moneyMax!),
					)
				this._toaster.warn('Encountering heavy money drift', this._calculator.targetServer.hostname)
			} else if (this._calculator.targetServer.moneyAvailable! < this._calculator.targetServer.moneyMax! * 0.99) {
				this._logger
					.warn()
					.withIdentifier(this._batch)
					.withFormat('Encountering money drift %s < %s')
					.print(
						this._formatter.money(this._calculator.targetServer.moneyAvailable!),
						this._formatter.money(this._calculator.targetServer.moneyMax!),
					)
			}

			// Check if server has been weakened to the server minimum difficulty or not
			if (this._calculator.targetServer.hackDifficulty! > this._calculator.targetServer.minDifficulty!) {
				this._ns.print(this._calculator.targetServer.hackDifficulty!, ' ', this._calculator.targetServer.minDifficulty!)
				this._logger
					.warn()
					.withIdentifier(this._batch)
					.withFormat('Encountering security drift %s > %s')
					.print(
						this._formatter.security(this._calculator.targetServer.hackDifficulty!),
						this._formatter.security(this._calculator.targetServer.minDifficulty!),
					)
				this._toaster.warn('Encountering security drift', this._calculator.targetServer.hostname)
			}

			this._batch++
			this._logger.spacer()
		}
	}

	/**
	 * Thread budget per batch: lendable weaken-sized threads, capped by what a batch at the max hack percentage needs.
	 */
	async determineMaxThreads(): Promise<number> {
		const maxAvailableThreads = await this._ramClient.lookupTotalThreads()
		const maxNeededThreads = this._calculator.findThreadCounts()
		return Math.min(maxAvailableThreads, calculateTotalThreads(maxNeededThreads.threads))
	}

	async refreshMaxThreads(): Promise<void> {
		this._maxThreads = await this.determineMaxThreads()
	}

	async refreshMaxHackPercentage(): Promise<void> {
		const bounds = await this._cncClient.get()
		this._calculator.maxHackPercentage = bounds.maxHackPercentage
	}

	/**
	 * Picks the largest hack percentage whose batch fits the thread budget, capped by the max hack percentage.
	 */
	refreshHackPercentage(): void {
		this._hackPercentage = this._calculator.findHackingPercentage(this._maxThreads)
	}

	/**
	 * Replaces the reservations with ones for `calculatedThreads`, held until the next refresh.
	 *
	 * @remarks
	 * The thread counts assume home's core count, so weaken and grow prefer home and are pinned to it when it has more
	 * than one core. Hack avoids home to leave room for them.
	 *
	 * @param batchDuration - in ms
	 */
	async reserveThreads(batchDuration: number, calculatedThreads: HGWThreads): Promise<void> {
		const reservationTime = batchDuration > refreshPeriod ? batchDuration : refreshPeriod + batchDuration // TODO improve less than calculation
		this._reservations = await this._ramClient.reserveThreads(
			{
				name: 'weaken',
				tickets: calculatedThreads.weakenThreadCount,
				allocationSize: enums.scriptCost.weaken,
				duration: reservationTime,
				affinity: {
					hostnames: ['home'],
					anti: false,
					hard: this._calculator.homeServer.cpuCores > 1,
				},
			},
			{
				name: 'grow',
				tickets: calculatedThreads.growThreadCount,
				allocationSize: enums.scriptCost.grow,
				duration: reservationTime,
				affinity: {
					hostnames: ['home'],
					anti: false,
					hard: this._calculator.homeServer.cpuCores > 1,
				},
			},
			{
				name: 'hack',
				tickets: calculatedThreads.hackThreadCount,
				allocationSize: enums.scriptCost.hack,
				duration: reservationTime,
				affinity: {
					hostnames: ['home'],
					anti: true,
					hard: false,
				},
			},
		)
		this._reservedThreadsTotal = calculateTotalTickets(Object.values(this._reservations).flat())
	}
}
