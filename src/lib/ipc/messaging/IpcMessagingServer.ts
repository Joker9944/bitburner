import type { NS } from '@ns'
import { IpcPortClient, type Envelop } from '/lib/ipc/IpcPortClient'
import type { Message } from '/lib/ipc/messaging/Message'
import type { Request } from '/lib/ipc/messaging/Request'

/**
 * Server that reads requests and sends responses on the same port.
 */
export function simplex<T>(ns: NS, identifier: string, port: number): IpcMessagingServer<T> {
	return new IpcMessagingServer(new IpcPortClient<Message<T>>(ns, identifier, port))
}

/**
 * Server on a port pair.
 *
 * @param portIn - port the requests arrive on
 * @param portOut - port the responses go to
 */
export function duplex<T>(ns: NS, identifier: string, portIn: number, portOut: number): IpcMessagingServer<T> {
	return new IpcMessagingServer(new IpcPortClient<Message<T>>(ns, identifier, portIn, portOut))
}

/**
 * Request/response server, handling one request at a time.
 */
export class IpcMessagingServer<T> {
	private readonly _portClient: IpcPortClient<Message<T>>

	constructor(portClient: IpcPortClient<Message<T>>) {
		this._portClient = portClient
	}

	/**
	 * Waits for the next request addressed to this server.
	 */
	async listen(): Promise<RequestHandler<T>> {
		const envelope = await this._portClient.read()
		return this._buildRequestHandler(envelope)
	}

	/**
	 * Like `listen`, but gives up after `tries` polls of 200 ms.
	 *
	 * @returns the handler, or `undefined` when no request arrived
	 */
	async tryListen(tries: number): Promise<RequestHandler<T> | undefined> {
		const envelope = await this._portClient.tryRead(tries)
		if (envelope === undefined) return undefined
		return this._buildRequestHandler(envelope)
	}

	private _buildRequestHandler(envelop: Envelop<Message<T>>): RequestHandler<T> {
		return new RequestHandler(this._portClient, {
			endpoint: envelop.data.endpoint,
			messageId: envelop.data.messageId,
			requester: envelop.author,
			messageData: envelop.data.messageData,
		})
	}
}

/**
 * One received request, answered with `respond`.
 */
export class RequestHandler<T> {
	readonly request: Request<T>
	private readonly _portClient: IpcPortClient<Message<T>>

	constructor(portClient: IpcPortClient<Message<T>>, request: Request<T>) {
		this._portClient = portClient
		this.request = request
	}

	/**
	 * Sends `data` back to the requester under the request's message id.
	 */
	async respond(data: T): Promise<void> {
		const message: Message<T> = {
			endpoint: this.request.endpoint,
			messageId: this.request.messageId,
			messageData: data,
		}

		await this._portClient.write(this.request.requester, message)
	}
}
