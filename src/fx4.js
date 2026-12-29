import { InstanceStatus } from '@companion-module/base'

const TIMEOUT = 5000

export class Fx4 {
	#base
	#password
	#events
	#abort = new AbortController()

	/**
	 * @param {{ host: string, password?: string }} options
	 * @param {{ onStatus: Function, onLog: Function }} events
	 */
	constructor({ host, password }, events) {
		this.#events = events
		this.#password = password
		if (!host) {
			events.onStatus(InstanceStatus.BadConfig, 'Enter the address of the Fx4')
			return
		}
		this.#base = `http://${host.includes(':') ? `[${host}]` : host}`
		events.onStatus(InstanceStatus.Ok)
	}

	destroy() {
		this.#abort.abort()
	}

	/** @param {number} input counted from 0 */
	setPreferredInput(input) {
		return this.#send('/PreferredInput.cgx', { Input: input })
	}

	reboot() {
		return this.#send('/RebootDevice.cgx', {})
	}

	async #send(path, body) {
		if (!this.#base) return
		if (this.#password) body.Password = this.#password
		try {
			const response = await fetch(this.#base + path, {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify(body),
				signal: AbortSignal.any([this.#abort.signal, AbortSignal.timeout(TIMEOUT)]),
			})
			await response.arrayBuffer()
			if (response.status === 401 || response.status === 403) {
				this.#events.onStatus(InstanceStatus.AuthenticationFailure, 'Check the password')
				return
			}
			this.#events.onStatus(InstanceStatus.Ok)
			if (!response.ok) this.#events.onLog('error', `The Fx4 refused the command: HTTP ${response.status}`)
		} catch (err) {
			if (this.#abort.signal.aborted) return
			const reason = err.name === 'TimeoutError' ? 'The Fx4 does not answer' : err.cause?.message || err.message
			this.#events.onStatus(InstanceStatus.ConnectionFailure, reason)
			this.#events.onLog('error', `Command failed: ${reason}`)
		}
	}
}
