import type { NS } from '@ns'
import { getNetNodes } from '/lib/NetNode'
import * as enums from '/lib/enums'

const batcherScripts = Object.values(enums.BatcherScripts) as string[]

/**
 * Kills every H4cker, Fluffer and Batcher process on the network.
 *
 * @remarks
 * Workers already started finish on their own; reservations stay until they time out.
 */
export async function main(ns: NS): Promise<void> {
	const execServerHostname = ns.getHostname()
	const processes = getNetNodes(ns, execServerHostname).flatMap((node) =>
		ns.ps(node.hostname).filter((process) => batcherScripts.includes(process.filename)),
	)
	processes.forEach((process) => ns.kill(process.pid))
}
