export declare const menuSeparator: unique symbol;
export type MenuActionResult = unknown | false | void;
export type MenuAction = () => MenuActionResult | Promise<MenuActionResult>;
type MenuChoiceBase = {
    /** Text of the choice (shown in the list). */
    name: string;
    /** Description shown for the currently highlighted option. */
    description?: string;
    /** Whether the choice is disabled (cannot be selected). */
    disabled?: boolean | string;
};
type ActionMenuChoice = {
    /** Action to perform when selected. Return `false` to leave the current menu loop. */
    action?: MenuAction;
    value?: never;
};
type ValueMenuChoice = {
    /** Value returned when this option is selected. */
    value: string | number;
    action?: never;
};
export type MenuChoice = MenuChoiceBase & (ActionMenuChoice | ValueMenuChoice);
export type ChoiceMenuItem = MenuChoice | typeof menuSeparator | undefined;
type MultiSelectMenuChoice = MenuChoiceBase & (ActionMenuChoice | ValueMenuChoice) & {
    /** Whether this option is selected by default. */
    checked?: boolean;
};
export type MultipleChoiceMenuItem = MultiSelectMenuChoice | typeof menuSeparator | undefined;
export type ExitMenuSetting = boolean | {
    /** Text of the choice (shown in the list). */
    name: string;
};
export type RetryMenuSetting = boolean | {
    /** Text of the choice (shown in the list). */
    name: string;
};
export type ManualFilterOption = boolean | {
    /** Prompt message shown before filtering. */
    name: string;
};
type NonFilterableChoiceOptions = {
    /** Enable text filtering over menu choices. */
    filterable?: false | undefined;
    defaultFilterValue?: never;
    debounceTimeout?: never;
    manualFiltering?: never;
};
type FilterableChoiceOptions = {
    /** Enable text filtering over menu choices. */
    filterable: true;
    /** Optional initial filter value. */
    defaultFilterValue?: string;
} & ({
    /** Manual filtering asks for a query first, then renders a regular select menu. */
    manualFiltering?: ManualFilterOption;
    debounceTimeout?: never;
} | {
    /** Debounce timeout in milliseconds for type-ahead filtering. */
    debounceTimeout?: number;
    manualFiltering?: never;
});
export type ChoiceMenuOptions = {
    /** Repeat the menu after a selected action/value is handled. */
    repeatMenu?: boolean;
    /** Add a retry option that forces another loop, even when `repeatMenu` is false. */
    addRetryOption?: RetryMenuSetting;
    /** Add a choice to leave the current menu loop. */
    addExitCurrentMenuOption?: ExitMenuSetting;
    /** Backward-compatible alias for `addExitCurrentMenuOption`. */
    addExitCurrentMenuLoopOption?: ExitMenuSetting;
    /** Add a choice that exits the process with status 0. */
    addExitProgramOption?: ExitMenuSetting;
    /** Include descriptions in static filtering. */
    searchDescription?: boolean;
    /** Number of items shown per page (separators included). */
    pageSize?: number;
} & (NonFilterableChoiceOptions | FilterableChoiceOptions);
export type MultiSelectMenuOptions = {
    /** Number of items shown per page (separators included). */
    pageSize?: number;
};
/**
 * Ask a yes/no question to the user.
 *
 * @param question Yes/no question to ask.
 * @param defaultAnswer Default answer (`true` by default).
 * @returns Promise resolving to `true` for yes, `false` for no.
 */
export declare const askYesNo: (question: string, defaultAnswer?: boolean) => Promise<boolean>;
/**
 * Prompts the user for text input.
 *
 * @param message Prompt message to display.
 * @param defaultValue Optional default value.
 * @returns Promise resolving to the entered value or `undefined`.
 */
export declare const ask: (message: string, defaultValue?: string) => Promise<string | undefined>;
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
export declare const selectMenu: (message: string, choices: ChoiceMenuItem[] | ((inputValue?: string) => ChoiceMenuItem[] | Promise<ChoiceMenuItem[]>), { repeatMenu, addRetryOption, addExitCurrentMenuOption, addExitCurrentMenuLoopOption, addExitProgramOption, searchDescription, pageSize, ...filterOptions }?: ChoiceMenuOptions) => Promise<unknown | void>;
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
export declare const multiSelectMenu: (message: string, choices: MultipleChoiceMenuItem[], { pageSize }?: MultiSelectMenuOptions) => Promise<unknown[]>;
/**
 * Shows a prompt to ask the user for a password or other secret.
 *
 * @param message Message to show in the prompt.
 * @param mask Mask to use for the password. `true` uses `*` (default).
 * @returns Promise with the entered secret.
 */
export declare const askSecret: (message: string, mask?: boolean | string) => Promise<string>;
export {};
