import { beforeEach, describe, expect, it, vi } from 'vitest'

const { checkboxMock, confirmMock, inputMock, passwordMock, searchMock, selectMock, SeparatorMock } = vi.hoisted(() => {
	class MockSeparator {}

	return {
		checkboxMock: vi.fn(),
		confirmMock: vi.fn(),
		inputMock: vi.fn(),
		passwordMock: vi.fn(),
		searchMock: vi.fn(),
		selectMock: vi.fn(),
		SeparatorMock: MockSeparator
	}
})

vi.mock('@inquirer/prompts', () => ({
	checkbox: checkboxMock,
	confirm: confirmMock,
	input: inputMock,
	password: passwordMock,
	search: searchMock,
	select: selectMock,
	Separator: SeparatorMock
}))

import { ask, askSecret, askYesNo, menuSeparator, multiSelectMenu, selectMenu } from '../src/index.js'

beforeEach(() => {
	checkboxMock.mockReset()
	confirmMock.mockReset()
	inputMock.mockReset()
	passwordMock.mockReset()
	searchMock.mockReset()
	selectMock.mockReset()
})

describe('askYesNo', () => {
	it('forwards message and default value', async () => {
		confirmMock.mockResolvedValueOnce(true)
		const result = await askYesNo('Continue?', false)

		expect(result).toBe(true)
		expect(confirmMock).toHaveBeenCalledWith({
			message: 'Continue?',
			default: false
		})
	})
})

describe('ask', () => {
	it('forwards message and default value', async () => {
		inputMock.mockResolvedValueOnce('new-value')
		const result = await ask('Filter?', 'seed')

		expect(result).toBe('new-value')
		expect(inputMock).toHaveBeenCalledWith({
			message: 'Filter?',
			default: 'seed'
		})
	})
})

describe('askSecret', () => {
	it('maps mask=true to *', async () => {
		passwordMock.mockResolvedValueOnce('secret')
		const result = await askSecret('Password?')

		expect(result).toBe('secret')
		expect(passwordMock).toHaveBeenCalledWith({
			message: 'Password?',
			mask: '*'
		})
	})

	it('forwards custom mask', async () => {
		passwordMock.mockResolvedValueOnce('abc')
		await askSecret('Token?', '#')

		expect(passwordMock).toHaveBeenCalledWith({
			message: 'Token?',
			mask: '#'
		})
	})
})

describe('selectMenu', () => {
	it('maps regular choices with description, disabled and page size', async () => {
		const action = vi.fn().mockResolvedValue(undefined)
		selectMock.mockResolvedValueOnce(action)

		await selectMenu(
			'Pick one',
			[
				{
					name: 'One',
					description: 'first',
					disabled: 'not now',
					action
				}
			],
			{ pageSize: 5 }
		)

		expect(selectMock).toHaveBeenCalledTimes(1)
		expect(selectMock).toHaveBeenCalledWith({
			message: 'Pick one',
			pageSize: 5,
			choices: [
				{
					name: 'One',
					description: 'first',
					disabled: 'not now',
					value: action
				}
			]
		})
	})

	it('supports undefined and explicit separator values', async () => {
		selectMock.mockImplementationOnce(async ({ choices }) => {
			const finalChoice = choices[choices.length - 1] as { value: () => false }
			return finalChoice.value
		})

		await selectMenu('Menu', [
			undefined,
			menuSeparator,
			{
				name: 'done',
				action: () => false
			}
		])

		const calledWith = selectMock.mock.calls[0][0] as { choices: unknown[] }
		expect(calledWith.choices[0]).toBeInstanceOf(SeparatorMock)
		expect(calledWith.choices[1]).toBeInstanceOf(SeparatorMock)
	})

	it('returns selected value for value-based choices', async () => {
		selectMock.mockResolvedValueOnce('beta')

		const result = await selectMenu('Pick', [
			{ name: 'Alpha', value: 'alpha' },
			{ name: 'Beta', value: 'beta' }
		])

		expect(result).toBe('beta')
	})

	it('loops when repeatMenu is true', async () => {
		const keepGoing = vi.fn().mockResolvedValue(undefined)
		const stop = vi.fn().mockResolvedValue(false)
		selectMock.mockResolvedValueOnce(keepGoing).mockResolvedValueOnce(stop)

		await selectMenu(
			'Loop',
			[
				{
					name: 'Work',
					action: keepGoing
				}
			],
			{ repeatMenu: true }
		)

		expect(selectMock).toHaveBeenCalledTimes(2)
		expect(keepGoing).toHaveBeenCalledTimes(1)
		expect(stop).toHaveBeenCalledTimes(1)
	})

	it('adds and executes leave-current-menu option', async () => {
		selectMock.mockImplementationOnce(async ({ choices }) => {
			const leaveChoice = choices.find(
				(choice: unknown) =>
					!(choice instanceof SeparatorMock) && (choice as { name: string }).name === 'Leave this menu'
			) as { value: () => Promise<void> }
			return leaveChoice.value
		})

		await selectMenu('Menu', [], { repeatMenu: true, addExitCurrentMenuOption: true })

		expect(selectMock).toHaveBeenCalledTimes(1)
	})

	it('keeps backward compatibility for addExitCurrentMenuLoopOption', async () => {
		selectMock.mockImplementationOnce(async ({ choices }) => {
			const leaveChoice = choices.find(
				(choice: unknown) => !(choice instanceof SeparatorMock) && (choice as { name: string }).name === 'Back'
			) as { value: () => Promise<void> }
			return leaveChoice.value
		})

		await selectMenu('Menu', [], { repeatMenu: true, addExitCurrentMenuLoopOption: { name: 'Back' } })

		const calledWith = selectMock.mock.calls[0][0] as { choices: Array<{ name?: string }> }
		expect(calledWith.choices.some((choice) => choice?.name === 'Back')).toBe(true)
	})

	it('adds and executes retry option even with repeatMenu disabled', async () => {
		selectMock
			.mockImplementationOnce(async ({ choices }) => {
				const retryChoice = choices.find(
					(choice: unknown) => !(choice instanceof SeparatorMock) && (choice as { name: string }).name === 'Retry'
				) as { value: () => Promise<void> }
				return retryChoice.value
			})
			.mockResolvedValueOnce('final-value')

		const result = await selectMenu('Menu', [{ name: 'V', value: 'final-value' }], { addRetryOption: true })

		expect(result).toBe('final-value')
		expect(selectMock).toHaveBeenCalledTimes(2)
	})

	it('adds and executes exit program option', async () => {
		const exitSpy = vi.spyOn(process, 'exit').mockImplementation(() => undefined as never)
		selectMock.mockImplementationOnce(async ({ choices }) => {
			const exitChoice = choices.find(
				(choice: unknown) => !(choice instanceof SeparatorMock) && (choice as { name: string }).name === 'Exit program'
			) as { value: () => Promise<void> }
			return exitChoice.value
		})

		await selectMenu('Menu', [], { addExitProgramOption: true })

		expect(exitSpy).toHaveBeenCalledWith(0)
		exitSpy.mockRestore()
	})

	it('supports filtering with search over name and description', async () => {
		searchMock.mockImplementationOnce(async ({ source }) => {
			const filtered = await source('needle')
			expect(filtered).toHaveLength(1)
			return (filtered[0] as { value: string }).value
		})

		const result = await selectMenu(
			'Filter',
			[
				{ name: 'Alpha', value: 'alpha', description: 'none' },
				{ name: 'Beta', value: 'beta', description: 'contains needle' }
			],
			{ filterable: true, searchDescription: true }
		)

		expect(result).toBe('beta')
		expect(searchMock).toHaveBeenCalledWith({
			message: 'Filter',
			source: expect.any(Function),
			pageSize: 10
		})
	})

	it('supports manual filtering mode using ask then select', async () => {
		inputMock.mockResolvedValueOnce('beta')
		selectMock.mockResolvedValueOnce('beta')

		const result = await selectMenu(
			'Filter',
			[
				{ name: 'Alpha', value: 'alpha' },
				{ name: 'Beta', value: 'beta' }
			],
			{ filterable: true, manualFiltering: true, defaultFilterValue: 'seed' }
		)

		expect(result).toBe('beta')
		expect(inputMock).toHaveBeenCalledWith({
			message: 'Search for:',
			default: 'seed'
		})
		expect(selectMock).toHaveBeenCalledTimes(1)
		expect(searchMock).not.toHaveBeenCalled()
	})

	it('passes filter text to dynamic choice providers', async () => {
		const dynamicChoices = vi.fn(async (inputValue?: string) => [
			{ name: `From ${inputValue ?? ''}`, value: inputValue ?? '' }
		])
		searchMock.mockImplementationOnce(async ({ source }) => {
			const filtered = await source('query')
			return (filtered[0] as { value: string }).value
		})

		const result = await selectMenu('Filter', dynamicChoices, { filterable: true })

		expect(result).toBe('query')
		expect(dynamicChoices).toHaveBeenCalledWith('query')
	})

	it('uses debounce timeout after first filter call', async () => {
		const timeoutSpy = vi.spyOn(globalThis, 'setTimeout').mockImplementation((handler: TimerHandler) => {
			if (typeof handler === 'function') {
				handler()
			}
			return 0 as unknown as NodeJS.Timeout
		})

		searchMock.mockImplementationOnce(async ({ source }) => {
			await source('a')
			const filtered = await source('ab')
			return (filtered[0] as { value: string }).value
		})

		const result = await selectMenu(
			'Filter',
			[
				{ name: 'A', value: 'a' },
				{ name: 'AB', value: 'ab' }
			],
			{ filterable: true, debounceTimeout: 25 }
		)

		expect(result).toBe('ab')
		expect(timeoutSpy).toHaveBeenCalled()
		timeoutSpy.mockRestore()
	})
})

describe('multiSelectMenu', () => {
	it('executes action choices and returns selected values', async () => {
		const action = vi.fn().mockResolvedValue(undefined)
		checkboxMock.mockResolvedValueOnce([action, 'v2', 3])

		const result = await multiSelectMenu(
			'Pick many',
			[
				{
					name: 'Run action',
					action,
					checked: true
				},
				menuSeparator,
				{
					name: 'Value A',
					value: 'v2'
				},
				{
					name: 'Value B',
					value: 3,
					disabled: 'disabled sample'
				}
			],
			{ pageSize: 7 }
		)

		expect(action).toHaveBeenCalledTimes(1)
		expect(result).toEqual(['v2', 3])
		expect(checkboxMock).toHaveBeenCalledWith({
			message: 'Pick many',
			pageSize: 7,
			choices: [
				{
					name: 'Run action',
					value: action,
					checked: true,
					description: undefined,
					disabled: undefined
				},
				expect.any(SeparatorMock),
				{
					name: 'Value A',
					value: 'v2',
					checked: undefined,
					description: undefined,
					disabled: undefined
				},
				{
					name: 'Value B',
					value: 3,
					checked: undefined,
					description: undefined,
					disabled: 'disabled sample'
				}
			]
		})
	})
})
