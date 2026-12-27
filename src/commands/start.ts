import type { NS } from '@ns'
import * as enums from 'lib/enums'

const daemonScripts = Object.values(enums.DaemonScripts)

/**
 * Launches every daemon on home that isn't running yet, in `DaemonScripts` order. See `.okf/scripts/start.md`.
 */
export async function main(ns: NS): Promise<void> {
	daemonScripts.forEach((script) => ns.exec(script, 'home', { preventDuplicates: true }))
}
