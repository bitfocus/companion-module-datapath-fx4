import assert from 'node:assert/strict'
import { test } from 'node:test'
import { Fx4 } from '../src/fx4.js'

const connect = (t, password, status = 200) => {
	const requests = []
	const statuses = []
	t.mock.method(globalThis, 'fetch', async (url, { method, body }) => {
		requests.push([method, url, JSON.parse(body)])
		return new Response('{}', { status })
	})
	const events = { onStatus: (level) => statuses.push(level), onLog: () => {} }
	return { device: new Fx4({ host: '10.0.0.1', password }, events), requests, statuses }
}

test('sends the input, with the password only when there is one', async (t) => {
	const open = connect(t)
	await open.device.setPreferredInput(1)
	assert.deepEqual(open.requests, [['POST', 'http://10.0.0.1/PreferredInput.cgx', { Input: 1 }]])

	const locked = connect(t, 'secret')
	await locked.device.setPreferredInput(1)
	assert.deepEqual(locked.requests[0][2], { Input: 1, Password: 'secret' })
})

test('shows a refused password', async (t) => {
	const { device, statuses } = connect(t, 'wrong', 401)
	await device.reboot()
	assert.deepEqual(statuses, ['ok', 'authentication_failure'])
})
