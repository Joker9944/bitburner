import type { NS } from '@ns'

/**
 * Total hacking exp needed to reach `targetSkillLevel`, including player and BitNode multipliers.
 */
export function findExpCost(ns: NS, targetSkillLevel: number): number {
	const hackingSkillMultiplier = ns.getPlayer().mults.hacking * ns.getBitNodeMultipliers().HackingLevelMultiplier
	return ns.formulas.skills.calculateExp(targetSkillLevel, hackingSkillMultiplier)
}
