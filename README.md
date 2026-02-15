# simple-menus

Light wrappers around `@inquirer/prompts` for common CLI menu patterns.

Contributor docs live in [`CONTRIBUTORS.md`](./CONTRIBUTORS.md).

## Install

Install from GitHub using a semver tag range:

```sh
npm install github:gerukin/simple-menus#semver:^0.2.0
```

Or in `package.json`:

```json
{
	"dependencies": {
		"simple-menus": "github:gerukin/simple-menus#semver:^0.2.0"
	}
}
```

## Quick Start

```ts
import { ask, askSecret, askYesNo, menuSeparator, multiSelectMenu, selectMenu } from 'simple-menus'

const confirmed = await askYesNo('Continue?')
if (!confirmed) process.exit(0)

const label = await ask('Label?', 'default')
const token = await askSecret('API token?', true)
console.log({ label, tokenLength: token.length })

const selected = await selectMenu(
	'Main menu',
	[
		{
			name: 'Run task',
			description: 'Runs your main operation',
			action: async () => {
				console.log('Task started')
			}
		},
		menuSeparator,
		{
			name: 'Choose profile A',
			value: 'profile-a'
		}
	],
	{ filterable: true, searchDescription: true }
)

console.log('Selected value:', selected)

const picked = await multiSelectMenu('Pick multiple', [
	{ name: 'Action item', action: async () => console.log('Action ran') },
	{ name: 'Value item', value: 'v1', checked: true }
])

console.log('Picked values:', picked)
```

## API

### `askYesNo(question, defaultAnswer?)`

- Signature: `askYesNo(question: string, defaultAnswer?: boolean): Promise<boolean>`
- Behavior: asks a yes/no question and returns the selected boolean.

### `ask(message, defaultValue?)`

- Signature: `ask(message: string, defaultValue?: string): Promise<string | undefined>`
- Behavior: prompts for text input.

### `askSecret(message, mask?)`

- Signature: `askSecret(message: string, mask?: boolean | string): Promise<string>`
- Behavior: asks for hidden input. If `mask` is `true`, `*` is used.

### `selectMenu(message, choices, options?)`

- Signature: `selectMenu(message: string, choices: ChoiceMenuItem[] | ((inputValue?: string) => ChoiceMenuItem[] | Promise<ChoiceMenuItem[]>), options?: ChoiceMenuOptions): Promise<unknown | void>`
- Behavior:
  - executes action-based choices
  - returns value-based choices when `repeatMenu` is disabled
  - supports static filtering and dynamic-source filtering
  - supports retry/exit helper choices

### `multiSelectMenu(message, choices, options?)`

- Signature: `multiSelectMenu(message: string, choices: MultipleChoiceMenuItem[], options?: MultiSelectMenuOptions): Promise<unknown[]>`
- Behavior:
  - action choices run immediately (in order)
  - non-action selected values are returned

### `menuSeparator`

- Signature: `const menuSeparator: unique symbol`
- Behavior: explicit separator marker in `choices`.
- Backward compatibility: `undefined` is also accepted as a separator.

### Quick usage patterns

- Basic menu: `await selectMenu("Title", [{ name, action }])`
- Value menu: `await selectMenu("Title", [{ name, value }])`
- Repeating menu: `await selectMenu("Title", choices, { repeatMenu: true })`
- Retry helper: `addRetryOption: true`
- Exit current loop: return `false` from an action or use `addExitCurrentMenuOption`
- Exit process: `addExitProgramOption: true` (calls `process.exit(0)`)
- Filter static choices: `filterable: true` (+ `searchDescription`, `debounceTimeout`)
- Manual filtering: `filterable: true, manualFiltering: true`
- Dynamic filtering: pass `choices` as a function and set `filterable: true`

## Type Reference

```ts
export type ChoiceMenuItem = MenuChoice | typeof menuSeparator | undefined
export type MultipleChoiceMenuItem = MultiSelectMenuChoice | typeof menuSeparator | undefined

export type MenuChoice =
	| { name: string; description?: string; disabled?: boolean | string; action?: MenuAction; value?: never }
	| { name: string; description?: string; disabled?: boolean | string; value: string | number; action?: never }

export type ChoiceMenuOptions = {
	repeatMenu?: boolean
	addRetryOption?: boolean | { name: string }
	addExitCurrentMenuOption?: boolean | { name: string }
	addExitCurrentMenuLoopOption?: boolean | { name: string } // backward-compatible alias
	addExitProgramOption?: boolean | { name: string }
	searchDescription?: boolean
	pageSize?: number
} & (
	| { filterable?: false }
	| {
			filterable: true
			defaultFilterValue?: string
			manualFiltering?: boolean | { name: string }
			debounceTimeout?: number
	  }
)

export type MultiSelectMenuOptions = {
	pageSize?: number
}
```

## Behavior Notes

- `selectMenu` supports action and value choices in the same list.
- For action choices:
  - action runs on selection
  - returning `false` exits the current loop
- For value choices:
  - with `repeatMenu: false`, selected value is returned immediately
  - with `repeatMenu: true`, loop continues
- Filtering behavior:
  - static array + `filterable: true`: built-in filtering by name (and optionally description)
  - function choices + `filterable: true`: function receives input, and no extra filtering is applied
  - `manualFiltering` prompts for query first, then runs a regular select menu
- `multiSelectMenu` returns only non-action values after executing selected actions.

## Versioning and Updates

- Versioning follows Semantic Versioning.
- Changes are documented in `CHANGELOG.md`.
- Update to a newer compatible version:

```sh
npm update simple-menus
```
