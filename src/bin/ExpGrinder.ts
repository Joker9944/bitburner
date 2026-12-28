import type { AutocompleteData, NS } from '@ns'
import { Logger } from '/lib/logging/Logger'
import { FlufferCalculator } from '/lib/FlufferCalculator'
import { positionalArgument } from '/lib/positionalArgument'
import type { ArgsSchema } from '/lib/ArgsSchema'
import * as enums from 'lib/enums'
import { createHardwareClient, type HardwareClient, Order } from '/daemons/hardware/HardwareClient'
import { RenewState } from '/daemons/hardware/HardwareMessageType'

const identifierPrefix = 'exp-grinder-'

const argsSchema = [[enums.CommonArgs.maxThreads, 10000]] as ArgsSchema

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function autocomplete(data: AutocompleteData, args: string[]): unknown {
	data.flags(argsSchema)
	return [...data.servers]
}

/**
 * Weakens one target forever with as many threads as fit, to farm hacking exp.
 *
 * `run bin/ExpGrinder.ts [<target>] [--max-threads 10000]`
 *
 * @remarks
 * Claims up to `--max-threads` weaken threads on the servers with the fewest cores, or as many as fit, as claim
 * `weaken` of requester `exp-grinder-<target>`. Renews the claim after every round and exits when the claim is rejected or
 * revoked. See `.okf/scripts/exp-grinder.md`.
 */
export async function main(ns: NS): Promise<void> {
	ns.disableLog('ALL')

	const args = ns.flags(argsSchema)
	const maxThreads = args[enums.CommonArgs.maxThreads] as number
	const targetServerHostname = positionalArgument(args, 0, 'foodnstuff') as string

	await new ExpGrinder(ns, maxThreads, targetServerHostname).main()
}

class ExpGrinder {
	readonly maxThreads: number
	private readonly _ns: NS
	private readonly _logger: Logger
	private readonly _calculator: FlufferCalculator
	private readonly _hardwareClient: HardwareClient
	private _batch = 1

	constructor(ns: NS, maxThreads: number, targetServerHostname: string) {
		this._ns = ns

		this._logger = new Logger(ns)

		this.maxThreads = maxThreads

		this._calculator = new FlufferCalculator(ns, ns.getServer(targetServerHostname))
		this._hardwareClient = createHardwareClient(ns, identifierPrefix + targetServerHostname)
	}

	async main(): Promise<void> {
		let plan = await this._hardwareClient.planSlot()
		let plannedThreads = this.maxThreads
		plan.identifier('weaken')
			.duration(this._calculator.determineWWait() + 10000)
			.fill('weaken', enums.scriptCost.weaken, plannedThreads, () => 1, Order.fewestCores)
		if (!plan.fits()) {
			const failure = plan.failure()!
			if (failure.placed === 0) {
				this._logger.error().withIdentifier('plan-weaken').print('Could not place a single thread')
				return
			}
			plannedThreads = failure.placed
			this._logger.warn().withIdentifier('plan-weaken').print(JSON.stringify(failure))
			plan = plan.retry().fill('weaken', enums.scriptCost.weaken, plannedThreads, () => 1, Order.fewestCores)
		}
		const success = await plan.claim()
		if (!success) {
			this._logger.error().withIdentifier('plan-weaken').print('hardware plan got rejected')
			return
		}
		const placement = plan.placements()['weaken']

		// noinspection InfiniteLoopJS
		while (true) {
			let startedThreads = 0
			for (const [hostname, plan] of Object.entries(placement)) {
				const pid = this._ns.exec(
					enums.LaunchpadScripts.weaken,
					hostname,
					{
						threads: plan.count,
					},
					this._calculator.targetServer.hostname,
				)
				if (pid === 0) {
					this._logger.warn().withIdentifier(this._batch).print(`Could not start weaken on ${hostname}`)
				} else {
					startedThreads += plan.count
				}
			}
			if (startedThreads !== plannedThreads) {
				this._logger
					.warn()
					.withIdentifier(this._batch)
					.print(`Planned ${plannedThreads} threads, started only ${startedThreads}`)
			}

			await this._ns.sleep(this._calculator.determineWWait() + 200)
			this._calculator.update()
			this._batch++

			const renewState = await this._hardwareClient.renew('weaken')
			if (renewState === RenewState.revoked) {
				this._logger.error().withIdentifier(this._batch).print('hardware claim got revoked')
				return
			}
		}
	}
}
