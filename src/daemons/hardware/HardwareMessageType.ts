/**
 * Every payload on the hardware ports.
 */
export type HardwareMessageType = EnqueueResponse | ClaimRequest | RenewState | string | boolean

/**
 * Answer to `enqueue`, sent once the client's slot opens.
 */
export type EnqueueResponse = {
	/**
	 * Proof of the open slot; the claim must carry it.
	 */
	ticket: number
	/**
	 * Unclaimed resources to plan with.
	 */
	snapshot: ServerResourcesSnapshot
}

/**
 * Resources of every rooted server, by hostname.
 */
export type ServerResourcesSnapshot = { [hostname: string]: ServerResource }

/**
 * Resources of one server.
 */
export type ServerResource = {
	cores: number
	/**
	 * RAM in thousandths of a GB. Unclaimed RAM in the snapshot a client receives.
	 */
	ramMB: number
}

/**
 * Body of a `claim` request.
 */
export type ClaimRequest = {
	ticket: number
	claim: ServerResourcesClaim
}

/**
 * RAM held by one claim.
 */
export type ServerResourcesClaim = {
	/**
	 * Claim id, unique per requester.
	 */
	identifier: string
	hosts: { [hostname: string]: ServerResourceClaim }
	/**
	 * Ms the claim stays valid after each renewal. Without it the claim never expires.
	 */
	duration?: number
}

/**
 * RAM a claim holds on one server, in thousandths of a GB.
 */
export type ServerResourceClaim = {
	ramMB: number
}

/**
 * Answer to `renew`.
 */
export enum RenewState {
	/**
	 * Renewed, the hardware matches the plan.
	 */
	valid,
	/**
	 * Renewed, but the rooted servers' cores or RAM differ from the plan. Stays set for the claim's lifetime.
	 */
	changed,
	/**
	 * Not renewed: the claim is unknown or expired.
	 */
	revoked,
}
