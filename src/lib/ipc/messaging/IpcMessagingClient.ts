import type { NS } from '@ns'
import type { Envelop } from '/lib/ipc/IpcPortClient'
import { IpcPortClient } from '/lib/ipc/IpcPortClient'
import type { Message } from '/lib/ipc/messaging/Message'
import type { Response } from '/lib/ipc/messaging/Response'

/**
 * Client that sends requests and reads responses on the same port.
 *
 * @param host - identifier of the server to talk to
 * @param identifier - own name, the recipient of the responses
 */
export function simplex<T>(ns: NS, host: string, identifier: string, port: number): IpcMessagingClient<T> {
	return new IpcMessagingClient(host, new IpcPortClient<Message<T>>(ns, identifier, port))
}

/**
 * Client on a port pair.
 *
 * @param host - identifier of the server to talk to
 * @param identifier - own name, the recipient of the responses
 * @param portIn - port the responses arrive on
 * @param portOut - port the requests go to
 */
export function duplex<T>(ns: NS, host: string, identifier: string, portIn: number, portOut: number): IpcMessagingClient<T> {
	return new IpcMessagingClient(host, new IpcPortClient<Message<T>>(ns, identifier, portIn, portOut))
}

/**
 * Request/response client. Every call waits for its response; message ids are `<identifier>-<counter>`.
 *
 * @remarks
 * The response read is the first one addressed to this identifier, not matched by message id.
 */
export class IpcMessagingClient<T> {
	private readonly _host: string
	private readonly _portClient: IpcPortClient<Message<T>>

	private _index = 0

	constructor(host: string, portClient: IpcPortClient<Message<T>>) {
		this._host = host
		this._portClient = portClient
	}

	/**
	 * Request with optional data.
	 */
	async get(endpoint: unknown, data?: T): Promise<Response<T>> {
		const message: Message<T> = {
			endpoint: endpoint,
			messageId: this._portClient.identifier + '-' + this._index++,
		}

		if (data !== undefined) {
			message.messageData = data
		}

		await this._portClient.write(this._host, message)
		return await this._listen()
	}

	/**
	 * Request with data.
	 */
	async post(endpoint: unknown, data: T): Promise<Response<T>> {
		const message: Message<T> = {
			endpoint: endpoint,
			messageId: this._portClient.identifier + '-' + this._index++,
			messageData: data,
		}

		await this._portClient.write(this._host, message)
		return await this._listen()
	}

	private async _listen(): Promise<Response<T>> {
		const envelope = (await this._portClient.read()) as Envelop<Message<T>>
		return {
			endpoint: envelope.data.endpoint,
			messageId: envelope.data.messageId,
			host: envelope.author,
			messageData: envelope.data.messageData,
		}
	}
}
