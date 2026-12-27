/**
 * Global limits for all controllers, held and broadcast by the CnC broadcaster.
 */
export type Bounds = {
	/**
	 * Largest share of a target's max money one batch may hack, 0–1.
	 */
	maxHackPercentage: number
	/**
	 * Thread cap per round, used by Fluffer.
	 */
	maxThreads: number
}
