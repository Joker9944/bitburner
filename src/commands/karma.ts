import type { NS } from '@ns'

export async function main(ns: NS): Promise<void> {
	ns.tprint(ns.heart.break())
}
