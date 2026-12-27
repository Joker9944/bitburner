import type { Server } from '@ns'

/**
 * Whether hack, grow and weaken work on `server` right now: it is rooted and the hacking level meets its requirement.
 */
export function canHack(server: Server, hackingLevel: number): boolean {
	return server.hasAdminRights && server.requiredHackingSkill !== undefined && hackingLevel >= server.requiredHackingSkill
}
