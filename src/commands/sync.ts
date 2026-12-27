import type { NS } from '@ns'
import { getNetNodes } from '/lib/NetNode'
import { LaunchpadScripts } from '/lib/enums'

/**
 * Copies the launchpad workers from home to every server, replacing older copies.
 *
 * @remarks
 * R00ter only copies them when it roots a server, so servers rooted earlier keep outdated workers until this runs.
 */
export async function main(ns: NS): Promise<void> {
	getNetNodes(ns).forEach((node) => {
		ns.scp(Object.values(LaunchpadScripts), node.hostname, 'home')
	})
}
