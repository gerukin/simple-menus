import { checkbox, confirm, input, password, search, select, Separator } from '@inquirer/prompts'

const DEFAULT_LEAVE_MENU_NAME = 'Leave this menu'
const DEFAULT_EXIT_PROGRAM_NAME = 'Exit program'
const DEFAULT_FILTER_NAME = 'Search for:'
const DEFAULT_RETRY_NAME = 'Retry'
const DEFAULT_PAGE_SIZE = 10

export const menuSeparator = Symbol('simple-menus.separator')

export type MenuActionResult = unknown | false | void
export type MenuAction = () => MenuActionResult | Promise<MenuActionResult>

type MenuChoiceBase = {
	/** Text of the choice (shown in the list). */
	name: string

	/** Description shown for the currently highlighted option. */
	description?: string

	/** Whether the choice is disabled (cannot be selected). */
	disabled?: boolean | string
}

type ActionMenuChoice = {
	/** Action to perform when selected. Return `false` to leave the current menu loop. */
	action?: MenuAction

	value?: never
}

type ValueMenuChoice = {
	/** Value returned when this option is selected. */
	value: string | number

	action?: never
}

export type MenuChoice = MenuChoiceBase & (ActionMenuChoice | ValueMenuChoice)
export type ChoiceMenuItem = MenuChoice | typeof menuSeparator | undefined

type MultiSelectMenuChoice = MenuChoiceBase &
	(ActionMenuChoice | ValueMenuChoice) & {
		/** Whether this option is selected by default. */
		checked?: boolean
	}

export type MultipleChoiceMenuItem = MultiSelectMenuChoice | typeof menuSeparator | undefined

export type ExitMenuSetting =
	| boolean
	| {
			/** Text of the choice (shown in the list). */
			name: string
	  }

export type RetryMenuSetting =
	| boolean
	| {
			/** Text of the choice (shown in the list). */
			name: string
	  }

export type ManualFilterOption =
	| boolean
	| {
			/** Prompt message shown before filtering. */
			name: string
	  }

type NonFilterableChoiceOptions = {
	/** Enable text filtering over menu choices. */
	filterable?: false | undefined

	defaultFilterValue?: never
	debounceTimeout?: never
	manualFiltering?: never
}

type FilterableChoiceOptions = {
	/** Enable text filtering over menu choices. */
	filterable: true

	/** Optional initial filter value. */
	defaultFilterValue?: string
} & (
	| {
			/** Manual filtering asks for a query first, then renders a regular select menu. */
			manualFiltering?: ManualFilterOption

			debounceTimeout?: never
	  }
	| {
			/** Debounce timeout in milliseconds for type-ahead filtering. */
			debounceTimeout?: number

			manualFiltering?: never
	  }
)

export type ChoiceMenuOptions = {
	/** Repeat the menu after a selected action/value is handled. */
	repeatMenu?: boolean

	/** Add a retry option that forces another loop, even when `repeatMenu` is false. */
	addRetryOption?: RetryMenuSetting

	/** Add a choice to leave the current menu loop. */
	addExitCurrentMenuOption?: ExitMenuSetting

	/** Backward-compatible alias for `addExitCurrentMenuOption`. */
	addExitCurrentMenuLoopOption?: ExitMenuSetting

	/** Add a choice that exits the process with status 0. */
	addExitProgramOption?: ExitMenuSetting

	/** Include descriptions in static filtering. */
	searchDescription?: boolean

	/** Number of items shown per page (separators included). */
	pageSize?: number
} & (NonFilterableChoiceOptions | FilterableChoiceOptions)

export type MultiSelectMenuOptions = {
	/** Number of items shown per page (separators included). */
	pageSize?: number
}

type PromptMenuChoice = {
	name: string
	description?: string
	disabled?: boolean | string
	value: unknown
}

type PromptMenuItem = PromptMenuChoice | Separator

const isSeparator = (item: ChoiceMenuItem | MultipleChoiceMenuItem): item is typeof menuSeparator | undefined =>
	item === undefined || item === menuSeparator

const getPromptValue = (choice: MenuChoice | MultiSelectMenuChoice): unknown =>
	'value' in choice ? choice.value : choice.action

/**
 * Ask a yes/no question to the user.
 *
 * @param question Yes/no question to ask.
 * @param defaultAnswer Default answer (`true` by default).
 * @returns Promise resolving to `true` for yes, `false` for no.
 */
export const askYesNo = (question: string, defaultAnswer = true): Promise<boolean> =>
	confirm({
		message: question,
		default: defaultAnswer
	})

/**
 * Prompts the user for text input.
 *
 * @param message Prompt message to display.
 * @param defaultValue Optional default value.
 * @returns Promise resolving to the entered value or `undefined`.
 */
export const ask = (message: string, defaultValue?: string): Promise<string | undefined> =>
	input({
		message,
		default: defaultValue
	})

const normalizeExitCurrentSetting = (
	addExitCurrentMenuOption: ExitMenuSetting | undefined,
	addExitCurrentMenuLoopOption: ExitMenuSetting | undefined
): ExitMenuSetting => {
	if (addExitCurrentMenuOption !== undefined) {
		return addExitCurrentMenuOption
	}

	return addExitCurrentMenuLoopOption ?? false
}

const mapChoiceItems = (choices: ChoiceMenuItem[]): PromptMenuItem[] =>
	choices.map((choice) => {
		if (isSeparator(choice)) {
			return new Separator()
		}

		return {
			name: choice.name,
			description: choice.description,
			disabled: choice.disabled,
			value: getPromptValue(choice)
		}
	})

/**
 * Shows a menu to allow the user to perform various actions.
 *
 * Static choices can be optionally filtered by text. Dynamic choice providers receive the filter
 * input and are responsible for filtering results themselves.
 *
 * @param message Message to show above the menu.
 * @param choices Menu choices, or a function that returns choices for a given filter input.
 * @param options Options to customize looping, dynamic entries, filtering, and page size.
 * @returns Promise resolving to selected non-action values when applicable.
 */
export const selectMenu = async (
	message: string,
	choices: ChoiceMenuItem[] | ((inputValue?: string) => ChoiceMenuItem[] | Promise<ChoiceMenuItem[]>),
	{
		repeatMenu = false,
		addRetryOption = false,
		addExitCurrentMenuOption,
		addExitCurrentMenuLoopOption,
		addExitProgramOption = false,
		searchDescription = false,
		pageSize = DEFAULT_PAGE_SIZE,
		...filterOptions
	}: ChoiceMenuOptions = {}
): Promise<unknown | void> => {
	const exitCurrentSetting = normalizeExitCurrentSetting(addExitCurrentMenuOption, addExitCurrentMenuLoopOption)
	const filterable = filterOptions.filterable ?? false
	const debounceTimeout = 'debounceTimeout' in filterOptions ? (filterOptions.debounceTimeout ?? 0) : 0
	const defaultFilterValue = 'defaultFilterValue' in filterOptions ? filterOptions.defaultFilterValue : undefined
	const manualFiltering = 'manualFiltering' in filterOptions ? filterOptions.manualFiltering : false
	const staticChoices = Array.isArray(choices)

	let keepLooping = true
	let forceLoop = false

	const addDynamicChoices = (baseChoices: ChoiceMenuItem[]): ChoiceMenuItem[] => {
		if (!addRetryOption && !exitCurrentSetting && !addExitProgramOption) {
			return baseChoices
		}

		const dynamicChoices = [...baseChoices]
		if (dynamicChoices.length > 0) {
			dynamicChoices.push(menuSeparator)
		}

		if (addRetryOption) {
			dynamicChoices.push({
				name: typeof addRetryOption === 'object' ? addRetryOption.name : DEFAULT_RETRY_NAME,
				action: async (): Promise<void> => {
					forceLoop = true
				}
			})
		}

		if (exitCurrentSetting) {
			dynamicChoices.push({
				name: typeof exitCurrentSetting === 'object' ? exitCurrentSetting.name : DEFAULT_LEAVE_MENU_NAME,
				action: async (): Promise<void> => {
					keepLooping = false
				}
			})
		}

		if (addExitProgramOption) {
			dynamicChoices.push({
				name: typeof addExitProgramOption === 'object' ? addExitProgramOption.name : DEFAULT_EXIT_PROGRAM_NAME,
				action: async (): Promise<void> => {
					process.exit(0)
				}
			})
		}

		if ((!filterable || manualFiltering) && dynamicChoices.length > pageSize) {
			dynamicChoices.push(menuSeparator)
		}

		return dynamicChoices
	}

	while (keepLooping) {
		forceLoop = false
		let actionOrValue: unknown
		let debounceNeeded = false

		if (filterable) {
			let filterValue = ''
			if (manualFiltering) {
				const filterPromptName =
					typeof manualFiltering === 'object' && manualFiltering.name ? manualFiltering.name : DEFAULT_FILTER_NAME
				filterValue = (await ask(filterPromptName, defaultFilterValue)) ?? ''
			}

			const filterChoices = async (inputValue: string | undefined): Promise<PromptMenuItem[]> => {
				if (debounceTimeout > 0 && debounceNeeded) {
					await new Promise((resolve) => {
						setTimeout(resolve, debounceTimeout)
					})
				}
				debounceNeeded = true

				const effectiveInput = inputValue === undefined ? defaultFilterValue : inputValue
				const dynamicSourceChoices = staticChoices ? choices : await choices(effectiveInput)
				const sourceChoices = [...dynamicSourceChoices]

				if (!effectiveInput || !staticChoices) {
					return mapChoiceItems(addDynamicChoices(sourceChoices))
				}

				const normalizedInput = effectiveInput.toLowerCase()
				const filtered = sourceChoices.filter((choice) => {
					if (isSeparator(choice)) {
						return false
					}

					const nameMatch = choice.name.toLowerCase().includes(normalizedInput)
					const descriptionMatch =
						searchDescription && typeof choice.description === 'string'
							? choice.description.toLowerCase().includes(normalizedInput)
							: false

					return nameMatch || descriptionMatch
				})

				return mapChoiceItems(addDynamicChoices(filtered))
			}

			if (filterValue) {
				actionOrValue = await select({
					message,
					choices: await filterChoices(filterValue),
					pageSize
				})
			} else {
				actionOrValue = await search({
					message,
					source: filterChoices,
					pageSize
				})
			}
		} else {
			const resolvedChoices = staticChoices ? choices : await choices()
			actionOrValue = await select({
				message,
				choices: mapChoiceItems(addDynamicChoices([...resolvedChoices])),
				pageSize
			})
		}

		if (typeof actionOrValue === 'function') {
			const actionResult = await (actionOrValue as MenuAction)()
			if (actionResult === false) {
				keepLooping = false
			}
		} else if (!repeatMenu) {
			return actionOrValue
		}

		if (!repeatMenu && !forceLoop) {
			keepLooping = false
		}
	}
}

/**
 * Shows a multi-select menu to allow selecting multiple options.
 *
 * Actions execute immediately (in selection order), then non-action values are returned.
 *
 * @param message Message to show above the menu.
 * @param choices Choices to show in the menu.
 * @param options Options to customize pagination.
 * @returns Promise resolving to selected non-action values.
 */
export const multiSelectMenu = async (
	message: string,
	choices: MultipleChoiceMenuItem[],
	{ pageSize = DEFAULT_PAGE_SIZE }: MultiSelectMenuOptions = {}
): Promise<unknown[]> => {
	const selectedActionsAndValues = await checkbox({
		message,
		choices: choices.map((choice) => {
			if (isSeparator(choice)) {
				return new Separator()
			}

			return {
				name: choice.name,
				value: getPromptValue(choice),
				checked: choice.checked,
				description: choice.description,
				disabled: choice.disabled
			}
		}),
		pageSize
	})

	for (const actionOrValue of selectedActionsAndValues) {
		if (typeof actionOrValue === 'function') {
			await (actionOrValue as MenuAction)()
		}
	}

	return selectedActionsAndValues.filter((value) => typeof value !== 'function')
}

/**
 * Shows a prompt to ask the user for a password or other secret.
 *
 * @param message Message to show in the prompt.
 * @param mask Mask to use for the password. `true` uses `*` (default).
 * @returns Promise with the entered secret.
 */
export const askSecret = async (message: string, mask: boolean | string = true): Promise<string> => {
	const secretMask = mask === true ? '*' : mask
	return password({
		message,
		mask: secretMask
	})
}
