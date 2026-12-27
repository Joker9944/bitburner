import type { NS } from '@ns'
import { positionalArgument } from '/lib/positionalArgument'

/**
 * Prints whether a port is full and its first message, for debugging the IPC.
 *
 * `run commands/print-port.ts [<port>]`, port 1 by default.
 */
export async function main(ns: NS): Promise<void> {
	const args = ns.flags([])
	const port = positionalArgument(args, 0, 1) as number

	const portHandle = ns.port.getHandle(port)
	ns.tprint(portHandle.isFull())
	ns.tprint(portHandle.peek())
}
