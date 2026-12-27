import type { HGWFormulasCalculator } from '/lib/HGWFormulasCalculator'
import * as enums from '/lib/enums'

/**
 * Ranks a target by what one batch thread earns: money and hacking exp per second over the threads of one batch.
 *
 * @remarks
 * Exp is converted to money with `MoneyValue.exp`. The weights scale money, exp and thread cost.
 */
export function calculateServerValue(calculator: HGWFormulasCalculator, weightMPS = 1, weightEPS = 1, weightTU = 1): number {
	const threadCost = calculator.calculateTotalThreads() * weightTU
	const valueMoney = calculator.calculateMoneyPerSecond() * weightMPS
	const eps = calculator.calculateHackExpPerSecond()
	const valueExp = eps * enums.MoneyValue.exp * weightEPS
	return (valueMoney + valueExp) / threadCost
}
