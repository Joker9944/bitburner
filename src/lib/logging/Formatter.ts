import type { NS } from '@ns'

/**
 * One place for how numbers are shown, built on `ns.format`.
 */
export class Formatter {
	private readonly _ns: NS

	constructor(ns: NS) {
		this._ns = ns
	}

	security(n: number): string {
		return this._ns.format.number(n) // 0.[000]
	}

	money(n: number): string {
		return '$' + this._ns.format.number(n) // $0.000a
	}

	ram(n: number): string {
		return this._ns.format.ram(n) // 0.00b
	}

	/**
	 * @param n - 0–1
	 */
	percentage(n: number): string {
		return this._ns.format.percent(n) // 0.00%
	}

	rep(n: number): string {
		return this._ns.format.number(n) // 0.000a
	}

	exp(n: number): string {
		return this._ns.format.number(n) // 0.000a
	}

	serverValue(n: number): string {
		return this._ns.format.number(n, 2) // 0.00a
	}
}
