import type { AutocompleteData, NS } from '@ns'
import { Logger } from '/lib/logging/Logger'
import { Fluffer } from '/bin/Fluffer'
import * as batcher from '/bin/Batcher'
import * as enums from '/lib/enums'
import { positionalArgument } from '/lib/positionalArgument'

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function autocomplete(data: AutocompleteData, args: string[]): unknown {
	data.flags(batcher.argsSchema)
	return [...data.servers]
}

/**
 * Per-target entry point: preps the target with Fluffer if needed, then batches it with Batcher forever.
 *
 * `run bin/H4cker.ts <target> [--hack-percentage-suggestion 0.2]`
 *
 * @remarks
 * Runs Fluffer and Batcher inside this process and takes Batcher's flags.
 * See `.okf/scripts/h4cker.md`.
 */
export async function main(ns: NS): Promise<void> {
	ns.disableLog('ALL')

	const logger = new Logger(ns)

	// TODO implement earnings prediction at start

	const args = ns.flags(batcher.argsSchema)
	const hackPercentageSuggestion = args[enums.CommonArgs.hackPercentageSuggestion] as number
	const targetServer = ns.getServer(positionalArgument(args, 0, 'n00dles') as string)
	if (targetServer.hackDifficulty! > targetServer.minDifficulty! || targetServer.moneyAvailable! < targetServer.moneyMax!) {
		logger.info().withIdentifier(targetServer.hostname).print('Fluffing')
		logger.info().terminal().withIdentifier(targetServer.hostname).print('Fluffing')
		await new Fluffer(ns, targetServer.hostname).main()
	}
	logger.info().withIdentifier(targetServer.hostname).print('Batching')
	logger.info().terminal().withIdentifier(targetServer.hostname).print('Batching')
	await new batcher.Batcher(ns, targetServer.hostname, hackPercentageSuggestion).main()
}
