import type { AutocompleteData, NS } from '@ns'
import { Logger } from '/lib/logging/Logger'
import * as fluffer from '/bin/Fluffer'
import * as batcher from '/bin/Batcher'
import { positionalArgument } from '/lib/positionalArgument'

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function autocomplete(data: AutocompleteData, args: string[]): unknown {
	data.flags(batcher.argsSchema)
	return [...data.servers]
}

/**
 * Per-target entry point: preps the target with Fluffer if needed, then batches it with Batcher forever.
 *
 * `run bin/H4cker.ts <target> [--max-hack-percentage 0.3] [--hack-percentage-suggestion 0.2]`
 *
 * @remarks
 * Runs Fluffer's and Batcher's `main` inside this process, so it takes Batcher's flags and passes them through.
 * See `.okf/scripts/h4cker.md`.
 */
export async function main(ns: NS): Promise<void> {
	ns.disableLog('ALL')

	const logger = new Logger(ns)

	// TODO implement earnings prediction at start

	const args = ns.flags([])
	const targetServer = ns.getServer(positionalArgument(args, 0, 'n00dles') as string)
	if (targetServer.hackDifficulty! > targetServer.minDifficulty! || targetServer.moneyAvailable! < targetServer.moneyMax!) {
		logger.info().withIdentifier(targetServer.hostname).print('Fluffing')
		logger.info().terminal().withIdentifier(targetServer.hostname).print('Fluffing')
		await fluffer.main(ns)
	}
	logger.info().withIdentifier(targetServer.hostname).print('Batching')
	logger.info().terminal().withIdentifier(targetServer.hostname).print('Batching')
	await batcher.main(ns)
}
