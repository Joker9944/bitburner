import type { NS } from '@ns'
import type { Reservation } from '/daemons/ram/RamMessageType'
import { calculateTickets } from '/daemons/ram/RamMessageType'

/**
 * Starts `script` on every reserved host, with as many threads as the reservation holds tickets.
 *
 * @param args - passed on to the script
 * @returns threads actually started. Execs that fail are skipped, so this can be less than the reserved total.
 */
export function execReservations(
	ns: NS,
	reservations: Reservation[],
	script: string,
	...args: (string | number | boolean)[]
): number {
	let startedThreads = 0
	for (const reservation of reservations) {
		const tickets = calculateTickets(reservation)
		const pid = ns.exec(script, reservation.hostname, tickets, ...args)
		if (pid !== 0) {
			startedThreads += tickets
		}
	}

	return startedThreads
}
