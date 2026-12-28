import type { NS } from '@ns'
import {
	type ServerResourcesClaim,
	type ClaimRequest,
	type HardwareMessageType,
	type ServerResourcesSnapshot,
	RenewState,
} from './HardwareMessageType'
import * as enums from '/lib/enums'
import { duplex, type IpcMessagingServer, type RequestHandler } from '/lib/ipc/messaging/IpcMessagingServer'
import { Logger } from '/lib/logging/Logger'
import { getNetNodes } from '/lib/NetNode'
import { HardwareEndpoints } from './HardwareEndpoints'

/**
 * Identifier clients address their requests to.
 */
export const hardwareManagerIdentifier = 'daemon-hardware-manager'
/**
 * Ms a slot holder has to send its claim.
 */
const planTimeout = 10000

type ClaimState = {
	claim: ServerResourcesClaim
	lastRenew: number
	stateAtPlan: ServerResourcesSnapshot
	/**
	 * Set once a renewal saw different hardware; later renewals answer `changed` without comparing.
	 */
	changed: boolean
}

type Slot = {
	ticket: number
	deadline: number
	state: ServerResourcesSnapshot
}

/**
 * Hands out network RAM as claims, letting one client at a time plan against a snapshot.
 *
 * `run daemons/hardware/HardwareManagerDaemon.ts`
 *
 * @remarks
 * Reads requests on port 5 and answers on port 6. Holds standing claims for 20 GB on home and for its own RAM.
 * See `.okf/scripts/hardware-manager-daemon.md`.
 */
export async function main(ns: NS): Promise<void> {
	ns.disableLog('ALL')

	await new HardwareManagerDaemon(ns).main()
}

class HardwareManagerDaemon {
	private readonly _ns: NS
	private readonly _logger: Logger
	private readonly _server: IpcMessagingServer<HardwareMessageType>

	private readonly _planQueue: RequestHandler<HardwareMessageType>[] = []
	private _nextTicket = 0
	private _slot: Slot | undefined
	private readonly _claimTable: Record<string, ClaimState[]> = {}

	constructor(ns: NS) {
		this._ns = ns

		this._logger = new Logger(ns)
		this._server = duplex(ns, hardwareManagerIdentifier, enums.PortIndex.hardwareRequests, enums.PortIndex.hardwareResponses)

		const snapshot = this.createTotalSnapshot()
		const now = Date.now()
		this._claimTable[hardwareManagerIdentifier] = []
		this._claimTable[hardwareManagerIdentifier].push({
			claim: {
				identifier: 'player',
				hosts: { home: { ramMB: 20000 } },
			},
			lastRenew: now,
			stateAtPlan: snapshot,
			changed: false,
		})
		this._claimTable[hardwareManagerIdentifier].push({
			claim: {
				identifier: hardwareManagerIdentifier,
				hosts: { [ns.getHostname()]: { ramMB: Math.round(ns.ramOverride() * 1000) } },
			},
			lastRenew: now,
			stateAtPlan: snapshot,
			changed: false,
		})
	}

	async main(): Promise<void> {
		while (true) {
			const handler = await this._server.tryListen(20)
			if (handler !== undefined) await this.handle(handler)
			if (this._slot !== undefined && this._slot.deadline < Date.now()) {
				this._logger.warn().withIdentifier(`ticket-${this._slot.ticket}`).print('plan timed out')
				this._slot = undefined
			}
			await this.openSlot()
			// TODO fill unclaimed RAM with share threads, toggled by a CnC bound; kill them on the claimed hosts before granting a claim
		}
	}

	async handle(handler: RequestHandler<HardwareMessageType>): Promise<void> {
		switch (handler.request.endpoint) {
			case HardwareEndpoints.enqueue: {
				this._planQueue.push(handler)
				break
			}
			case HardwareEndpoints.claim: {
				const data = handler.request.messageData as ClaimRequest | undefined
				if (data === undefined || data.ticket !== this._slot?.ticket) {
					this._logger.warn().withIdentifier(handler.request.messageId).print('claim request without the open ticket')
					await handler.respond(false)
					break
				}
				const hardwareState = this._slot.state
				this._slot = undefined
				if (!this.checkClaim(data.claim)) {
					this._logger.warn().withIdentifier(handler.request.messageId).print('claim request with invalid claim')
					await handler.respond(false)
					break
				}
				if (this._claimTable[handler.request.requester] === undefined) this._claimTable[handler.request.requester] = []
				else {
					const duplicates = this._claimTable[handler.request.requester].some(
						(value) => value.claim.identifier === data.claim.identifier,
					)
					if (duplicates) {
						this._logger.warn().withIdentifier(handler.request.messageId).print('claim request with duplicate claim')
						await handler.respond(false)
						break
					}
				}
				this._claimTable[handler.request.requester].push({
					claim: data.claim,
					lastRenew: Date.now(),
					stateAtPlan: hardwareState,
					changed: this.stateChanged(hardwareState),
				})
				await handler.respond(true)
				break
			}
			case HardwareEndpoints.renew: {
				const claimStates = this._claimTable[handler.request.requester]
				if (claimStates === undefined) {
					this._logger.warn().withIdentifier(handler.request.messageId).print('renew request on empty claim map')
					await handler.respond(RenewState.revoked)
					break
				}
				const claimId = handler.request.messageData as string
				const index = claimStates.findIndex((claimState) => claimState.claim.identifier === claimId)
				if (index < 0) {
					this._logger.warn().withIdentifier(handler.request.messageId).print('renew request on gone claim')
					await handler.respond(RenewState.revoked)
					break
				}
				const claimState = claimStates.at(index)!
				if (isExpired(claimState)) {
					this._logger.warn().withIdentifier(handler.request.messageId).print('renew request on expired claim')
					await handler.respond(RenewState.revoked)
					break
				}
				// TODO revoke when a claimed host is gone or has less RAM than claimed, e.g. a deleted cloud server
				claimState.lastRenew = Date.now()
				if (claimState.changed) {
					await handler.respond(RenewState.changed)
					break
				}
				const renewState = this.stateChanged(claimState.stateAtPlan) ? RenewState.changed : RenewState.valid
				if (renewState === RenewState.changed) claimState.changed = true
				await handler.respond(renewState)
				break
			}
			case HardwareEndpoints.release: {
				const claimStates = this._claimTable[handler.request.requester]
				if (claimStates === undefined) {
					this._logger.warn().withIdentifier(handler.request.messageId).print('release request on empty claim map')
					await handler.respond('OK')
					break
				}
				const claimId = handler.request.messageData as string
				const index = claimStates.findIndex((claimState) => claimState.claim.identifier === claimId)
				if (index >= 0) claimStates.splice(index, 1)
				await handler.respond('OK')
				break
			}
			default: {
				this._logger
					.error()
					.withIdentifier(handler.request.messageId)
					.withFormat('Manager does not handle %s endpoints')
					.print(handler.request.endpoint)
				await handler.respond('NOK')
				break
			}
		}
	}

	/**
	 * Answers the next queued `enqueue` with a ticket and a snapshot, unless a slot is open.
	 */
	async openSlot(): Promise<void> {
		if (this._slot !== undefined) return
		// TODO skip requesters that died while queued: the messageId carries their pid, check it with ns.isRunning
		//  The same check lets a duplicate claim replace the claim of a dead owner instead of being rejected,
		//  which needs the owner's pid stored per claim
		const handler = this._planQueue.shift()
		if (handler === undefined) return
		this._slot = {
			ticket: this._nextTicket++,
			deadline: Date.now() + planTimeout,
			state: this.createTotalSnapshot(),
		}
		await handler.respond({
			ticket: this._slot.ticket,
			snapshot: this.createUsedSnapshot(),
		})
	}

	claimedMBByHost(): Record<string, number> {
		const claimed: Record<string, number> = {}
		for (const state of Object.values(this._claimTable).flat())
			for (const [hostname, { ramMB }] of Object.entries(state.claim.hosts))
				claimed[hostname] = (claimed[hostname] ?? 0) + ramMB
		return claimed
	}

	/**
	 * Unclaimed RAM per rooted server: max RAM minus every claim on it, after dropping expired claims.
	 *
	 * @remarks
	 * Running scripts that hold no claim are invisible here.
	 */
	createUsedSnapshot(): ServerResourcesSnapshot {
		this.expireClaims()
		const claimed = this.claimedMBByHost()
		return Object.fromEntries(
			getNetNodes(this._ns)
				.map((node) => this._ns.getServer(node.hostname))
				.filter((server) => server.hasAdminRights)
				.map((server) => [
					server.hostname,
					{
						cores: server.cpuCores,
						ramMB: Math.max(0, Math.round(server.maxRam * 1000) - (claimed[server.hostname] ?? 0)),
					},
				]),
		)
	}

	/**
	 * Cores and max RAM per rooted server, the baseline for `changed`.
	 */
	createTotalSnapshot(): ServerResourcesSnapshot {
		return Object.fromEntries(
			getNetNodes(this._ns)
				.map((node) => this._ns.getServer(node.hostname))
				.filter((server) => server.hasAdminRights)
				.map((server) => [
					server.hostname,
					{
						cores: server.cpuCores,
						ramMB: Math.round(server.maxRam * 1000),
					},
				]),
		)
	}

	checkClaim(claim: ServerResourcesClaim): boolean {
		const snapshot = this.createUsedSnapshot()
		for (const entry of Object.entries(claim.hosts)) {
			if (snapshot[entry[0]] === undefined || snapshot[entry[0]].ramMB - entry[1].ramMB < 0) return false
		}
		return true
	}

	expireClaims(): void {
		const now = Date.now()
		for (const [requester, claimStates] of Object.entries(this._claimTable)) {
			this._claimTable[requester] = claimStates.filter((claimState) => {
				if (isExpired(claimState, now)) {
					this._logger.info().withIdentifier(claimState.claim.identifier).print('expiring claim')
					return false
				}
				return true
			})
		}
	}

	stateChanged(was: ServerResourcesSnapshot): boolean {
		return JSON.stringify(was) !== JSON.stringify(this.createTotalSnapshot())
	}
}

function canExpire(claimState: ClaimState): boolean {
	return claimState.claim.duration !== undefined
}

function isExpired(claimState: ClaimState, timestamp: number = Date.now()): boolean {
	if (!canExpire(claimState)) return false
	return claimState.lastRenew + claimState.claim.duration! < timestamp
}
