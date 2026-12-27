import type { Server } from '@ns'

/**
 * Shallow copy of a server, for predicting changes without touching the original.
 */
export function mockServer(original: Server): Server {
	return { ...original }
}

/**
 * Copy of a server as if prepped: max money, minimum security.
 */
export function mockMaxServer(original: Server): Server {
	const mock = mockServer(original)
	mock.moneyAvailable = original.moneyMax
	mock.hackDifficulty = original.minDifficulty
	return mock
}
