import type { AutocompleteData, NS } from '@ns'
import { findNetPath } from '/lib/NetNode'
import { positionalArgument } from '/lib/positionalArgument'
import { Logger } from '/lib/logging/Logger'

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function autocomplete(data: AutocompleteData, args: string[]): unknown {
	return [...data.servers]
}

/**
 * Prints the connect path from the current server to `<target>`.
 *
 * `run commands/pathfinder.ts <target>`
 */
export async function main(ns: NS): Promise<void> {
	const args = ns.flags([])
	const target = positionalArgument(args, 0, 'n00dles') as string

	const path = findNetPath(ns, ns.getHostname(), target)
	if (path !== undefined) {
		new Logger(ns)
			.logEntry()
			.terminal()
			.print(path.map((node) => node.hostname).join(' -> '))
	} else {
		new Logger(ns).error().terminal().withFormat('Could not find %s').print(target)
	}
}
