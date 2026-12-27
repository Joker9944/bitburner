import type { AutocompleteData, NS } from '@ns'
import { findNetPath } from '/lib/NetNode'
import { positionalArgument } from '/lib/positionalArgument'
import { Logger } from '/lib/logging/Logger'

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function autocomplete(data: AutocompleteData, args: string[]): unknown {
	return [...data.servers]
}

/**
 * Connects the terminal to `<target>` along the network path.
 *
 * `run commands/jump.ts <target>`
 *
 * @remarks
 * Requires Singularity.
 */
export async function main(ns: NS): Promise<void> {
	const args = ns.flags([])
	const targetHostname = positionalArgument(args, 0, 'n00dles') as string

	// You can connect to home from everywhere
	if (targetHostname === 'home') {
		ns.singularity.connect('home')
		return
	}

	const path = findNetPath(ns, ns.getHostname(), targetHostname)
	if (path !== undefined) {
		path.slice(1).forEach((node) => ns.singularity.connect(node.hostname))
	} else {
		new Logger(ns).error().terminal().withFormat('Could not find %s').print(targetHostname)
	}
}
