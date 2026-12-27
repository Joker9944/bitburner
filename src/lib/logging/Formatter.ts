import type { NS } from '@ns'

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
