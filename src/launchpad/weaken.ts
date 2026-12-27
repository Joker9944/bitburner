import type { NS } from '@ns'

/**
 * Worker: one `weaken` against the hostname in `args[0]`, then exit.
 *
 * @remarks
 * Started by the controllers through RAM reservations, with the thread count set by `exec`.
 */
export async function main(ns: NS): Promise<void> {
	await ns.weaken(ns.args[0] as string)
}
