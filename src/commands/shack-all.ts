import type { NS } from '@ns'
import { getNetNodes } from '/lib/NetNode'
import * as enums from '/lib/enums'
import { canHack } from '/lib/canHack'

const batcherScripts = Object.values(enums.BatcherScripts) as string[]

/**
 * Starts an H4cker for every hackable server with money and growth that no controller on this server targets yet.
 *
 * @remarks
 * Starts are 400 ms apart. See `.okf/scripts/shack-all.md`.
 */
export async function main(ns: NS): Promise<void> {
	const execServerHostname = ns.getHostname()
	const runningBatcherArgs = ns
		.ps(execServerHostname)
		.filter((process) => batcherScripts.includes(process.filename))
		.flatMap((process) => process.args)
	const hackingLevel = ns.getHackingLevel()
	const shackableServers = getNetNodes(ns)
		.map((node) => ns.getServer(node.hostname))
		.filter((server) => canHack(server, hackingLevel))
		.filter((server) => server.moneyMax !== 0)
		.filter((server) => server.serverGrowth !== undefined && server.serverGrowth > 1)
		.filter((server) => !runningBatcherArgs.includes(server.hostname))
	for (const server of shackableServers) {
		ns.exec(enums.BatcherScripts.h4cker, execServerHostname, 1, server.hostname)
		await ns.sleep(400)
	}
}
