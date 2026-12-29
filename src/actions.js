export function getActions(instance) {
	return {
		preferred_input: {
			name: 'Preferred Input',
			options: [
				{
					type: 'dropdown',
					id: 'input',
					label: 'Input',
					default: '2',
					choices: [
						{ id: '0', label: 'Input 1' },
						{ id: '1', label: 'Input 2' },
						{ id: '2', label: 'Input 3' },
					],
				},
			],
			callback: ({ options }) => instance.device?.setPreferredInput(Number(options.input)),
		},
		reboot: {
			name: 'Reboot Device',
			options: [],
			callback: () => instance.device?.reboot(),
		},
	}
}
