import type { Message } from '/lib/ipc/messaging/Message'

/**
 * A message as the server sees it; `requester` is the author of the envelope.
 */
export type Request<T> = Message<T> & {
	requester: string
}
