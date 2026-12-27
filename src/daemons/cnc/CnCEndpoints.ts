/**
 * Endpoints of the CnC broadcaster daemon.
 */
export enum CnCEndpoints {
	/**
	 * Answers the current `Bounds`.
	 */
	get,
	/**
	 * Data: new `Bounds`. Stores, persists and broadcasts them, answers `OK`.
	 */
	set,
}
