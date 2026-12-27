import type { Message } from '/lib/ipc/messaging/Message'

/**
 * A message as the client sees it; `host` is the author of the envelope.
 */
export type Response<T> = Message<T> & {
	host: string
}
