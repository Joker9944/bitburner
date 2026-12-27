import type { NS } from '@ns'

/**
 * The network as a tree, built by scanning outward from `origin`.
 *
 * @param maxDepth - levels below `origin`; -1 for no limit
 */
export function getNetTree(ns: NS, origin = 'home', maxDepth = -1): NetNode {
	return buildNetNode(ns, origin, origin, 0, maxDepth)
}

/**
 * A single node for `hostname`, without children.
 */
export function getNetNode(ns: NS, hostname: string): NetNode {
	return getNetTree(ns, hostname, 0)
}

/**
 * Connect path between any two servers: up from `fromHostname` to the closest common ancestor, then down to
 * `toHostname`.
 *
 * @returns nodes from `fromHostname` to `toHostname`, both included; `undefined` when either server doesn't exist
 */
export function findNetPath(ns: NS, fromHostname: string, toHostname: string): NetNode[] | undefined {
	const netNodes = getNetNodes(ns)
	const from = netNodes.find((node) => node.hostname === fromHostname)
	const to = netNodes.find((node) => node.hostname === toHostname)
	if (from === undefined || to === undefined) {
		return undefined
	}
	const up = from.ancestors()
	const down = to.ancestors()
	const common = up.find((node) => down.includes(node))!
	return [...up.slice(0, up.indexOf(common) + 1), ...down.slice(0, down.indexOf(common)).reverse()]
}

/**
 * Every node of `getNetTree`, depth first, `origin` first.
 */
export function getNetNodes(ns: NS, origin = 'home', maxDepth = -1): NetNode[] {
	return getNetTree(ns, origin, maxDepth).flat()
}

function buildNetNode(ns: NS, parent: string, current: string, depth: number, maxDepth: number): NetNode {
	const children = ns.scan(current).filter((hostname) => hostname != parent)
	if (children.length > 0 && (maxDepth === -1 || depth < maxDepth)) {
		const childNodes: NetNode[] = children.map((child) => buildNetNode(ns, current, child, depth + 1, maxDepth))
		const parentNode = new NetNode(ns, current, childNodes, depth, parent === current)
		childNodes.forEach((node) => (node.parent = parentNode))
		return parentNode
	} else {
		return new NetNode(ns, current, [], depth, parent === current)
	}
}

/**
 * A server in the network tree. `parent` points towards the origin.
 */
export class NetNode {
	private readonly _ns: NS

	readonly hostname: string
	parent?: NetNode
	readonly children: NetNode[]
	readonly depth: number
	/**
	 * Whether this is the origin of the tree.
	 */
	readonly netRoot: boolean

	constructor(ns: NS, hostname: string, children: NetNode[], depth: number, netRoot: boolean) {
		this._ns = ns

		this.hostname = hostname

		this.children = children
		this.depth = depth
		this.netRoot = netRoot
	}

	/**
	 * This node and all nodes below it, depth first.
	 */
	flat(): NetNode[] {
		if (this.children.length > 0) {
			const children = this.children.map((child) => child.flat()).flat()
			children.unshift(this)
			return children
		} else {
			return [this]
		}
	}

	/**
	 * This node and every node above it, up to the tree origin.
	 */
	ancestors(): NetNode[] {
		return this.parent === undefined ? [this] : [this, ...this.parent.ancestors()]
	}

	/**
	 * Path from an ancestor down to this node, for `singularity.connect` hop by hop.
	 *
	 * @param destinationHostname - an ancestor of this node, usually the tree origin
	 * @returns nodes from `destinationHostname` to this node, both included
	 * @throws Error when `destinationHostname` is not an ancestor
	 */
	searchPathUp(destinationHostname: string): NetNode[] {
		if (this.hostname === destinationHostname) {
			return [this]
		} else if (this.parent !== undefined) {
			const path = this.parent?.searchPathUp(destinationHostname)
			path.push(this)
			return path
		} else {
			// we are at root
			throw new Error('searchPathDown not implemented yet')
		}
	}
}
