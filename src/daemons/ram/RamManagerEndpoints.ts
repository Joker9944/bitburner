/**
 * Endpoints of the RAM manager daemon.
 */
export enum RamManagerEndpoints {
	/**
	 * Replaces the requester's reservations. Data: `ReservationRequest[]`. Answers `ReservationsByKey`, empty when
	 * rejected, or `NOK` without data.
	 */
	requestReservation,
	/**
	 * Drops all of the requester's reservations.
	 */
	releaseReservation,
	/**
	 * Answers the whole reservation table.
	 */
	lookupReservations,
	/**
	 * Data: allocation size in MB. Answers unreserved RAM per server in whole allocations, counting the requester's
	 * own reservations as free, or `NOK` without data.
	 */
	lookupFreeRamByAllotments,
}
