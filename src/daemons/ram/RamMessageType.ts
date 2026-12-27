/**
 * Every payload of the RAM manager protocol.
 */
export type RamMessageType = Allotments | ReservationRequest[] | ReservationsByKey | string | number

/**
 * An amount per hostname: RAM in MB on the wire, threads after `IpcRamClient.lookupThreads`.
 */
export type Allotments = {
	[hostname: string]: Allocation
}

export type Allocation = number

/**
 * One kind of thread a controller wants placed, e.g. all weaken threads of a batch.
 */
export type ReservationRequest = {
	name: string
	/**
	 * Number of allocations, i.e. threads.
	 */
	tickets: number
	/**
	 * RAM per ticket in MB: script RAM in GB × 1000.
	 */
	allocationSize: number
	affinity?: Affinity
	/**
	 * ms until the manager drops the reservation. Without it, it lasts until released.
	 */
	duration?: number
}

/**
 * Placement preference. Soft affinity orders hosts, `hostnames` first (or last with `anti`); hard affinity uses
 * only those hosts (or never with `anti`).
 */
export type Affinity = {
	anti: boolean
	hard: boolean
	hostnames: string[]
}

export type ReservationsByKey = {
	[key: string]: Reservation[]
}

/**
 * RAM lent to one owner on one host.
 */
export type Reservation = {
	/**
	 * Identifier of the client that holds it.
	 */
	owner: string
	name: string
	hostname: string
	/**
	 * Reserved RAM in MB, a whole multiple of `allocationSize`.
	 */
	ramMB: number
	allocationSize: number
	affinity?: Affinity
	/**
	 * Epoch ms after which the manager drops it.
	 */
	timeout?: number
}

/**
 * Whole allocations, i.e. threads, a reservation holds.
 */
export function calculateTickets(reservation: Reservation): number {
	return Math.floor(reservation.ramMB / reservation.allocationSize)
}

/**
 * Threads over several reservations.
 *
 * @remarks
 * Expects at least one reservation.
 */
export function calculateTotalTickets(reservations: Reservation[]): number {
	return reservations.map((reservation) => calculateTickets(reservation)).reduce((a, b) => a + b)
}
