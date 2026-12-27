import type { NS } from '@ns'
import { Logger } from 'lib/logging/Logger'
import type { Envelop } from '/lib/ipc/IpcPortClient'
import { IpcPortClient } from '/lib/ipc/IpcPortClient'
import * as enums from 'lib/enums'

/**
 * Identifier of the daemon. It never receives messages.
 */
export const portCleanupIdentifier = 'port-cleanup-daemon'
const allActivePorts = Object.values(enums.PortCleanup).filter((value) => Number.isInteger(value))

const timeout = 10000

/**
 * Every 10 s, drops the first message of each messaging port when it is older than 10 s.
 *
 * @remarks
 * Keeps a message whose recipient is gone from blocking a port forever. The broadcast port is not cleaned.
 * See `.okf/scripts/port-cleanup-daemon.md`.
 */
export async function main(ns: NS): Promise<void> {
	ns.disableLog('ALL')

	await new PortCleanupDaemon(ns).main()
}

export class PortCleanupDaemon {
	private readonly _ns: NS

	private readonly _logger: Logger

	private readonly _clients: IpcPortClient<unknown>[] = []

	constructor(ns: NS) {
		this._ns = ns
		this._logger = new Logger(ns)
		allActivePorts.forEach((port) => this._clients.push(new IpcPortClient<unknown>(ns, portCleanupIdentifier, +port)))
	}

	async main(): Promise<void> {
		// noinspection InfiniteLoopJS
		while (true) {
			const now = new Date().getTime()

			for (const client of this._clients) {
				const envelope = client.forcePeek()
				if (envelope === undefined) {
					continue
				}
				const sent = (envelope as Envelop<unknown>).sent
				if (now > sent + timeout) {
					this._logger
						.warn()
						.withFormat('Message in queue for longer than %s seconds %s')
						.print(timeout / 1000, JSON.stringify(envelope))
					client.pop()
				}
			}

			await this._ns.sleep(10000)
		}
	}
}
