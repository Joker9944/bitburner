import type { NS } from '@ns'
import { IpcPortClient } from '/lib/ipc/IpcPortClient'

/**
 * Writer of the value broadcast on `port`.
 */
export function create<T>(ns: NS, port: number): IpcBroadcastServer<T> {
	return new IpcBroadcastServer(new IpcPortClient<T>(ns, 'ALL', port))
}

export class IpcBroadcastServer<T> {
	private readonly _portClient: IpcPortClient<T>

	constructor(portClient: IpcPortClient<T>) {
		this._portClient = portClient
	}

	/**
	 * Replaces the current value with `data`.
	 */
	async broadcast(data: T): Promise<void> {
		this._portClient.pop()
		await this._portClient.write('ALL', data)
	}
}
