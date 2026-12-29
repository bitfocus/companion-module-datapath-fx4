export function getConfigFields() {
	return [
		{
			type: 'textinput',
			id: 'host',
			label: 'Address of the Fx4',
			width: 6,
			default: '',
			minLength: 1,
		},
		{
			type: 'secret-text',
			id: 'password',
			label: 'Password',
			description: 'Leave empty if no password is set on the Fx4',
			width: 6,
		},
	]
}
