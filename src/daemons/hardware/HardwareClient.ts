import type { NS } from '@ns'
import type { IpcMessagingClient } from '/lib/ipc/messaging/IpcMessagingClient'
import type {
	ServerResourcesClaim,
	ClaimRequest,
	EnqueueResponse,
	HardwareMessageType,
	ServerResourcesSnapshot,
	ServerResource,
	RenewState,
	ServerResourceClaim,
} from './HardwareMessageType'
import { duplex } from '/lib/ipc/messaging/IpcMessagingClient'
import * as enums from '/lib/enums'
import { HardwareEndpoints } from './HardwareEndpoints'
import { hardwareManagerIdentifier } from './HardwareManagerDaemon'

/**
 * @param identifier - requester identifier, shared by every claim of the calling script
 */
export function createHardwareClient(ns: NS, identifier: string): HardwareClient {
	const claimClient = duplex<HardwareMessageType>(
		ns,
		hardwareManagerIdentifier,
		identifier,
		enums.PortIndex.hardwareResponses,
		enums.PortIndex.hardwareRequests,
	)
	return new HardwareClient(claimClient)
}

/**
 * Talks to the hardware manager on ports 5 and 6.
 *
 * @remarks
 * See `.okf/modules/hardware-claims.md`.
 */
export class HardwareClient {
	private readonly _client: IpcMessagingClient<HardwareMessageType>

	constructor(claimClient: IpcMessagingClient<HardwareMessageType>) {
		this._client = claimClient
	}

	/**
	 * Waits for a slot, then returns an empty plan on the slot's snapshot.
	 *
	 * @remarks
	 * The slot closes 10 s after it opens, so plan and claim right away.
	 */
	async planSlot(): Promise<ClaimPlan> {
		const data = await this.enqueue()
		return new ClaimPlan(this, data.ticket, data.snapshot)
	}

	/**
	 * Waits for a slot. Resolves once the slot opens.
	 */
	async enqueue(): Promise<EnqueueResponse> {
		const response = await this._client.get(HardwareEndpoints.enqueue)

		return response.messageData as EnqueueResponse
	}

	/**
	 * @returns true when the claim was granted
	 */
	async claim(ticket: number, claim: ServerResourcesClaim): Promise<boolean> {
		const request: ClaimRequest = { ticket, claim }
		const response = await this._client.post(HardwareEndpoints.claim, request)

		return response.messageData as boolean
	}

	/**
	 * @param identifier - claim id
	 */
	async renew(identifier: string): Promise<RenewState> {
		const response = await this._client.post(HardwareEndpoints.renew, identifier)

		return response.messageData as RenewState
	}

	/**
	 * @param identifier - claim id
	 */
	async release(identifier: string): Promise<void> {
		await this._client.post(HardwareEndpoints.release, identifier)
	}
}

/**
 * Tolerance, in 1-core threads, for the floating-point sums in `ClaimPlan.fill`.
 */
const threadEpsilon = 1e-6

/**
 * Which servers a placement tries first. Ties go to the server with the most unclaimed RAM.
 */
export enum Order {
	/**
	 * For work that gains from cores: grow, weaken, share.
	 */
	mostCores,
	/**
	 * For work that doesn't: hack, experience, scripts.
	 */
	fewestCores,
}

/**
 * Threads of one script on one server. `size` is RAM per thread in thousandths of a GB.
 */
export type ScriptPlan = { size: number; count: number }

/**
 * Threads of one placement, by hostname.
 */
export type Placement = { [hostname: string]: ScriptPlan }

/**
 * Why a plan failed: the placement that didn't fit and how much of it did, in 1-core threads.
 */
export type Failure = { placement: string; needed: number; placed: number }

/**
 * Builds one claim from a slot's snapshot.
 *
 * @remarks
 * Each placement only sees the RAM left by the earlier ones. The first placement that doesn't fit is kept as the
 * failure and turns later placements into no-ops; check `fits` before claiming.
 */
export class ClaimPlan {
	private readonly _client: HardwareClient
	private readonly _ticket: number
	private readonly _snapshot: ServerResourcesSnapshot

	private _identifier?: string
	private _duration?: number

	private _failure?: Failure

	private readonly _placements: { [placement: string]: Placement } = {}

	constructor(client: HardwareClient, ticket: number, snapshot: ServerResourcesSnapshot) {
		this._client = client
		this._ticket = ticket
		this._snapshot = snapshot
	}

	/**
	 * Places threads over as many servers as needed until their weighted sum reaches `target`.
	 *
	 * @param threadSize - RAM per thread in thousandths of a GB
	 * @param target - needed threads, in 1-core threads
	 * @param weightPerCore - how many 1-core threads one thread on a server with that many cores is worth
	 * @throws Error when `placementName` is already placed
	 */
	fill(
		placementName: string,
		threadSize: number,
		target: number,
		weightPerCore: (cores: number) => number,
		order: Order,
	): ClaimPlan {
		if (!this.fits()) return this
		if (this._placements[placementName] !== undefined) throw new Error('placement already exists')

		const workingSnapshot = this._workingSnapshot(order)
		const planned: { [hostname: string]: ScriptPlan } = {}

		let remaining = target
		// using epsilon to account for rounding issues
		for (const [hostname, resources] of workingSnapshot) {
			if (remaining <= threadEpsilon) break
			const fittingThreadCount = Math.floor(resources.ramMB / threadSize)
			if (fittingThreadCount <= 0) continue
			const weight = weightPerCore(resources.cores)
			const needed = Math.ceil(remaining / weight - threadEpsilon)
			const threads = Math.min(fittingThreadCount, needed)
			planned[hostname] = { size: threadSize, count: threads }
			remaining -= threads * weight
		}

		if (remaining > threadEpsilon) {
			this._failure = {
				placement: placementName,
				needed: target,
				placed: target - remaining,
			}
			return this
		}

		this._addPlacement(placementName, planned)
		return this
	}

	/**
	 * Places one thread on the first server it fits on.
	 *
	 * @param threadSize - RAM in thousandths of a GB
	 * @throws Error when `placementName` is already placed
	 */
	place(placementName: string, threadSize: number, order: Order): ClaimPlan {
		if (!this.fits()) return this
		if (this._placements[placementName] !== undefined) throw new Error('placement already exists')

		const workingSnapshot = this._workingSnapshot(order)
		const candidate = workingSnapshot.find(([, resource]) => {
			return resource.ramMB - threadSize >= 0
		})

		if (candidate === undefined) {
			this._failure = {
				placement: placementName,
				needed: 1,
				placed: 0,
			}
			return this
		}
		const [hostname] = candidate
		this._addPlacement(placementName, {
			[hostname]: {
				size: threadSize,
				count: 1,
			},
		})
		return this
	}

	/**
	 * @param duration - ms the claim stays valid after each renewal; unset, it never expires
	 */
	duration(duration: number): ClaimPlan {
		this._duration = duration
		return this
	}

	/**
	 * @param identifier - claim id, unique per requester
	 */
	identifier(identifier: string): ClaimPlan {
		this._identifier = identifier
		return this
	}

	/**
	 * An empty plan on the same ticket and snapshot, keeping identifier and duration.
	 */
	retry(): ClaimPlan {
		const plan = new ClaimPlan(this._client, this._ticket, this._snapshot)
		if (this._identifier !== undefined) plan.identifier(this._identifier)
		if (this._duration !== undefined) plan.duration(this._duration)
		return plan
	}

	failure(): Failure | undefined {
		return this._failure
	}

	fits(): boolean {
		return this._failure === undefined
	}

	/**
	 * Threads per placement name and server, for starting the scripts after the grant.
	 */
	placements(): { [placement: string]: Placement } {
		return this._placements
	}

	/**
	 * @returns true when the claim was granted
	 * @throws Error when the plan failed or has no identifier
	 */
	async claim(): Promise<boolean> {
		if (!this.fits()) {
			const failure = this._failure!
			throw new Error(`plan failed at ${failure.placement}: placed ${failure.placed} of ${failure.needed}`)
		}
		if (this._identifier === undefined) throw new Error('identifier must be set')
		return this._client.claim(this._ticket, {
			identifier: this._identifier,
			hosts: this._buildClaimHosts(),
			duration: this._duration,
		})
	}

	private _buildClaimHosts(): { [hostname: string]: ServerResourceClaim } {
		const claim: { [hostname: string]: ServerResourceClaim } = {}
		for (const placement of Object.values(this._placements))
			for (const [hostname, plan] of Object.entries(placement))
				claim[hostname] = { ramMB: (claim[hostname]?.ramMB ?? 0) + plan.count * plan.size }
		return claim
	}

	private _workingSnapshot(order: Order): [string, ServerResource][] {
		const clone = structuredClone(this._snapshot)
		for (const [hostname, claim] of Object.entries(this._buildClaimHosts()))
			clone[hostname].ramMB = clone[hostname].ramMB - claim.ramMB
		const entries = Object.entries(clone)
		const direction = order === Order.mostCores ? -1 : 1
		entries.sort(([, a], [, b]) => direction * (a.cores - b.cores) || b.ramMB - a.ramMB)
		return entries
	}

	private _addPlacement(name: string, placements: Placement): void {
		this._placements[name] = placements
	}
}
