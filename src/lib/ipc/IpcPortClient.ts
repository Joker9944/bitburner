import type { NetscriptPort, NS } from '@ns'

/**
 * Reads and writes JSON envelopes on a Netscript port, or a pair of them.
 *
 * @remarks
 * Reads are head-of-line: a reader only looks at the first message of its port and waits until that one is
 * addressed to it. Waiting polls every 200 ms; only `tryRead` gives up.
 * See `.okf/modules/ipc.md`.
 */
export class IpcPortClient<T> {
	identifier: string
	private _ns: NS
	private _portHandleIn: NetscriptPort
	private _portHandleOut: NetscriptPort

	/**
	 * @param identifier - own name; messages addressed to it are the ones `read` takes
	 * @param portIn - port this client reads
	 * @param portOut - port this client writes, by default `portIn`
	 */
	constructor(ns: NS, identifier: string, portIn: number, portOut?: number) {
		this._ns = ns
		this.identifier = identifier
		this._portHandleIn = ns.port.getHandle(portIn)
		if (portOut === undefined) {
			this._portHandleOut = ns.port.getHandle(portIn)
		} else {
			this._portHandleOut = ns.port.getHandle(portOut)
		}
	}

	/**
	 * Waits until the first message is addressed to this client, then removes and returns it.
	 */
	async read(): Promise<Envelop<T>> {
		let readData
		do {
			const envelop = await this.peek()
			if (envelop.recipient === this.identifier) {
				readData = envelop
				this.pop()
			} else {
				await this._ns.sleep(200)
			}
		} while (readData === undefined)
		return readData
	}

	/**
	 * Like `read`, but gives up after `tries` polls that find the port empty or headed by another recipient's message.
	 *
	 * @returns the message, or `undefined` when none addressed to this client arrived
	 */
	async tryRead(tries: number): Promise<Envelop<T> | undefined> {
		let readData
		do {
			const envelop = this.forcePeek()
			if (envelop?.recipient === this.identifier) {
				readData = envelop
				this.pop()
			} else {
				tries--
				await this._ns.sleep(200)
			}
		} while (readData === undefined && tries > 0)
		return readData
	}

	/**
	 * Sends `data` to `recipient`, waiting while the port is full.
	 */
	async write(recipient: string, data: T): Promise<void> {
		const envelop: Envelop<T> = {
			author: this.identifier,
			recipient: recipient,
			sent: new Date().getTime(),
			data: data,
		}
		const json = JSON.stringify(envelop)
		while (!this._portHandleOut.tryWrite(json)) {
			await this._ns.sleep(200)
		}
	}

	/**
	 * Waits for any first message and returns it without removing it.
	 */
	async peek(): Promise<Envelop<T>> {
		let portData
		do {
			const peekData = this._portHandleIn.peek()
			if ((peekData as string) === 'NULL PORT DATA') {
				await this._ns.sleep(200)
			} else {
				portData = peekData
			}
		} while (portData === undefined)
		return JSON.parse(portData as string) as Envelop<T>
	}

	/**
	 * The first message without waiting, or `undefined` when the port is empty.
	 */
	forcePeek(): Envelop<T> | undefined {
		const peekData = this._portHandleIn.peek()
		if ((peekData as string) === 'NULL PORT DATA') {
			return undefined
		} else {
			return JSON.parse(peekData as string) as Envelop<T>
		}
	}

	/**
	 * Removes the first message, whoever it is addressed to.
	 */
	pop(): void {
		this._portHandleIn.read()
	}
}

/**
 * Wire format of every message.
 */
export type Envelop<T> = {
	author: string
	recipient: string
	/**
	 * Epoch ms. The port cleanup daemon drops messages older than 10 s.
	 */
	sent: number
	data: T
}
