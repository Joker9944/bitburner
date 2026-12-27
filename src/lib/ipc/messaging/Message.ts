/**
 * Payload of a messaging envelope.
 */
export type Message<T> = {
	/**
	 * Value of the server's endpoint enum, e.g. `RamManagerEndpoints`.
	 */
	endpoint: unknown
	messageId: string
	messageData?: T
}
