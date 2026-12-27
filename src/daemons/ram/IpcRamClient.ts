import type { NS } from '@ns'
import { ramManagerIdentifier } from '/daemons/ram/RamManagerDaemon'
import type { IpcMessagingClient } from '/lib/ipc/messaging/IpcMessagingClient'
import { duplex } from '/lib/ipc/messaging/IpcMessagingClient'
import type { Allotments, RamMessageType, ReservationRequest, ReservationsByKey } from '/daemons/ram/RamMessageType'
import { RamManagerEndpoints } from '/daemons/ram/RamManagerEndpoints'
import * as enums from '/lib/enums'
import { Toaster } from '/lib/logging/Toaster'

/**
 * Client for the RAM manager daemon.
 *
 * @param identifier - owner of the reservations. Each identifier holds one set of reservations, so every
 * controller needs its own.
 */
export function createRamClient(ns: NS, identifier: string): IpcRamClient {
	const client = duplex<RamMessageType>(
		ns,
		ramManagerIdentifier,
		identifier,
		enums.PortIndex.ramMessagingServerIn,
		enums.PortIndex.ramMessagingClientIn,
	)
	return new IpcRamClient(client, identifier, new Toaster(ns))
}

/**
 * Request/response client for the RAM manager daemon.
 */
export class IpcRamClient {
	private readonly _client: IpcMessagingClient<RamMessageType>
	private readonly _identifier: string
	private readonly _toaster: Toaster

	constructor(client: IpcMessagingClient<RamMessageType>, identifier: string, toaster: Toaster) {
		this._client = client
		this._identifier = identifier
		this._toaster = toaster
	}

	/**
	 * Replaces all reservations of this client with new ones, one set per request.
	 *
	 * @returns reservations by request name. A name is missing when nothing could be reserved for it.
	 * @throws Error when nothing at all could be reserved, after an error toast naming this client and the requests
	 */
	async reserveThreads(...reservations: ReservationRequest[]): Promise<ReservationsByKey> {
		const response = await this._client.post(RamManagerEndpoints.requestReservation, reservations)
		const data = response.messageData as ReservationsByKey

		if (Object.entries(data).length !== 0) {
			return data
		}
		const requested = reservations.map((request) => request.tickets + ' ' + request.name).join(', ')
		this._toaster.error('Reservation rejected, no RAM free', this._identifier)
		throw new Error(this._identifier + ': reservation rejected, no RAM free for ' + requested)
	}

	/**
	 * Drops all reservations of this client.
	 */
	async releaseReservations(): Promise<void> {
		await this._client.get(RamManagerEndpoints.releaseReservation)
	}

	/**
	 * Unreserved RAM per rooted server, in weaken-sized threads.
	 *
	 * @remarks
	 * This client's own reservations count as free, since its next request replaces them.
	 */
	async lookupThreads(): Promise<Allotments> {
		const response = await this._client.get(RamManagerEndpoints.lookupFreeRamByAllotments, enums.scriptCost.weaken)

		const data = response.messageData as Allotments
		const entries = Object.entries(data).map((entry) => [entry[0], this.mapRamToThreads(entry[1])])

		return Object.fromEntries(entries)
	}

	/**
	 * Sum of `lookupThreads` over all servers.
	 */
	async lookupTotalThreads(): Promise<number> {
		const data = await this.lookupThreads()
		const values = Object.values(data)
		if (values.length === 0) {
			return 0
		}
		return Object.values(data).reduce((a, b) => a + b)
	}

	/**
	 * The manager's whole reservation table, by hostname.
	 */
	async lookupReservations(): Promise<ReservationsByKey> {
		const response = await this._client.get(RamManagerEndpoints.lookupReservations)
		return response.messageData as ReservationsByKey
	}

	/**
	 * @param ram - in MB
	 */
	mapRamToThreads(ram: number): number {
		return Math.floor(ram / enums.scriptCost.weaken)
	}
}
