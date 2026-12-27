import type { NS } from '@ns'

/**
 * Prints the player's karma.
 */
export async function main(ns: NS): Promise<void> {
	ns.tprint(ns.heart.break())
}
