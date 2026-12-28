/**
 * Endpoints of the hardware manager.
 */
export enum HardwareEndpoints {
	/**
	 * Queue for a slot. Answered with an `EnqueueResponse` once the slot opens.
	 */
	enqueue,
	/**
	 * Grant or reject a claim. A claim with the open ticket closes the slot either way.
	 */
	claim,
	/**
	 * Extend a claim by its duration. Answered with a `RenewState`.
	 */
	renew,
	/**
	 * Drop a claim.
	 */
	release,
}
