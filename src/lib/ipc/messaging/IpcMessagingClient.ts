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
	return new IpcMessagingClient(host, ns.pid, new IpcPortClient<Message<T>>(ns, identifier, port))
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
	return new IpcMessagingClient(host, ns.pid, new IpcPortClient<Message<T>>(ns, identifier, portIn, portOut))
}

/**
 * Request/response client. Every call waits for its response; message ids are `<identifier>-<pid>-<counter>`.
 *
 * @remarks
 * Responses addressed to this identifier with another message id are dropped, e.g. one left over from a previous
 * instance that died while waiting.
 */
export class IpcMessagingClient<T> {
	private readonly _host: string
	private readonly _messageIdPrefix: string
	private readonly _portClient: IpcPortClient<Message<T>>

	private _index = 0

	/**
	 * @param pid - of the owning script, keeps message ids unique across restarts
	 */
	constructor(host: string, pid: number, portClient: IpcPortClient<Message<T>>) {
		this._host = host
		this._messageIdPrefix = portClient.identifier + '-' + pid + '-'
		this._portClient = portClient
	}

	/**
	 * Request with optional data.
	 */
	async get(endpoint: unknown, data?: T): Promise<Response<T>> {
		return await this._request(endpoint, data)
	}

	/**
	 * Request with data.
	 */
	async post(endpoint: unknown, data: T): Promise<Response<T>> {
		return await this._request(endpoint, data)
	}

	private async _request(endpoint: unknown, data?: T): Promise<Response<T>> {
		const message: Message<T> = {
			endpoint: endpoint,
			messageId: this._messageIdPrefix + this._index++,
		}
		if (data !== undefined) {
			message.messageData = data
		}

		await this._portClient.write(this._host, message)
		return await this._listen(message.messageId)
	}

	private async _listen(messageId: string): Promise<Response<T>> {
		let envelope: Envelop<Message<T>>
		do {
			envelope = await this._portClient.read()
		} while (envelope.data.messageId !== messageId)
		return {
			endpoint: envelope.data.endpoint,
			messageId: envelope.data.messageId,
			host: envelope.author,
			messageData: envelope.data.messageData,
		}
	}
}
