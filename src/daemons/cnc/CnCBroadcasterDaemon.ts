import type { NS } from '@ns'
import type { IpcBroadcastServer } from '/lib/ipc/broadcast/IpcBroadcastServer'
import { create } from '/lib/ipc/broadcast/IpcBroadcastServer'
import type { Bounds } from '/daemons/cnc/Bounds'
import * as enums from 'lib/enums'
import type { IpcMessagingServer } from '/lib/ipc/messaging/IpcMessagingServer'
import { simplex } from '/lib/ipc/messaging/IpcMessagingServer'
import { CnCEndpoints } from '/daemons/cnc/CnCEndpoints'
import { Logger } from '/lib/logging/Logger'

/**
 * Recipient identifier of the daemon.
 */
export const cncDaemonIdentifier = 'daemon-cnc'
/**
 * Where the bounds persist; read at start, written on every `set`.
 */
export const cncDataFile = '/data/cnc.json'

/**
 * Holds the bounds, broadcasts them on port 3 and answers `get`/`set` requests on port 4 until killed.
 *
 * `run daemons/cnc/CnCBroadcasterDaemon.ts [--max-hack-percentage 0.3]`
 *
 * @remarks
 * The flags are only used when no bounds have been persisted yet.
 * See `.okf/scripts/cnc-broadcaster-daemon.md`.
 */
export async function main(ns: NS): Promise<void> {
	ns.disableLog('ALL')

	const args = ns.flags([[enums.CommonArgs.maxHackPercentage, 0.3]])
	const maxHackPercentage = args[enums.CommonArgs.maxHackPercentage] as number

	await new CnCBroadcasterDaemon(ns, maxHackPercentage).main()
}

export class CnCBroadcasterDaemon {
	maxHackPercentage: number
	private readonly _ns: NS
	private readonly _logger: Logger
	private readonly _broadcastServer: IpcBroadcastServer<Bounds>
	private readonly _messagingServer: IpcMessagingServer<Bounds | string>

	constructor(ns: NS, maxHackPercentage: number) {
		this._ns = ns

		this._logger = new Logger(ns)

		this._broadcastServer = create<Bounds>(ns, enums.PortIndex.cncBroadcasting)
		this._messagingServer = simplex<Bounds | string>(ns, cncDaemonIdentifier, enums.PortIndex.cncMessaging)

		const json = ns.read(cncDataFile)
		if (json === '') {
			this.maxHackPercentage = maxHackPercentage
		} else {
			const data = JSON.parse(json) as Bounds
			this.maxHackPercentage = data.maxHackPercentage
		}
	}

	async main(): Promise<void> {
		await this._broadcastServer.broadcast({ maxHackPercentage: this.maxHackPercentage })
		// noinspection InfiniteLoopJS
		while (true) {
			const handler = await this._messagingServer.listen()
			switch (handler.request.endpoint) {
				case CnCEndpoints.get: {
					this._logger.info().withIdentifier(handler.request.messageId).print('Getting bounds')
					await handler.respond({ maxHackPercentage: this.maxHackPercentage })
					break
				}
				case CnCEndpoints.set: {
					const data = handler.request.messageData as Bounds
					this._logger
						.info()
						.withIdentifier(handler.request.messageId)
						.withFormat('Setting bounds to %s')
						.print(JSON.stringify(data))
					this.maxHackPercentage = data.maxHackPercentage

					this.write(data)

					await this._broadcastServer.broadcast(data)
					await handler.respond('OK')
					break
				}
			}
		}
	}

	write(bounds: Bounds): void {
		const json = JSON.stringify(bounds)
		this._ns.write(cncDataFile, json, 'w')
	}
}
