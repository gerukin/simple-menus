import { checkbox, confirm, input, password, search, select, Separator } from '@inquirer/prompts';
const DEFAULT_LEAVE_MENU_NAME = 'Leave this menu';
const DEFAULT_EXIT_PROGRAM_NAME = 'Exit program';
const DEFAULT_FILTER_NAME = 'Search for:';
const DEFAULT_RETRY_NAME = 'Retry';
const DEFAULT_PAGE_SIZE = 10;
export const menuSeparator = Symbol('simple-menus.separator');
const isSeparator = (item) => item === undefined || item === menuSeparator;
const getPromptValue = (choice) => 'value' in choice ? choice.value : choice.action;
/**
 * Ask a yes/no question to the user.
 *
 * @param question Yes/no question to ask.
 * @param defaultAnswer Default answer (`true` by default).
 * @returns Promise resolving to `true` for yes, `false` for no.
 */
export const askYesNo = (question, defaultAnswer = true) => confirm({
    message: question,
    default: defaultAnswer
});
/**
 * Prompts the user for text input.
 *
 * @param message Prompt message to display.
 * @param defaultValue Optional default value.
 * @returns Promise resolving to the entered value or `undefined`.
 */
export const ask = (message, defaultValue) => input({
    message,
    default: defaultValue
});
const normalizeExitCurrentSetting = (addExitCurrentMenuOption, addExitCurrentMenuLoopOption) => {
    if (addExitCurrentMenuOption !== undefined) {
        return addExitCurrentMenuOption;
    }
    return addExitCurrentMenuLoopOption ?? false;
};
const mapChoiceItems = (choices) => choices.map((choice) => {
    if (isSeparator(choice)) {
        return new Separator();
    }
    return {
        name: choice.name,
        description: choice.description,
        disabled: choice.disabled,
        value: getPromptValue(choice)
    };
});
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
export const selectMenu = async (message, choices, { repeatMenu = false, addRetryOption = false, addExitCurrentMenuOption, addExitCurrentMenuLoopOption, addExitProgramOption = false, searchDescription = false, pageSize = DEFAULT_PAGE_SIZE, ...filterOptions } = {}) => {
    const exitCurrentSetting = normalizeExitCurrentSetting(addExitCurrentMenuOption, addExitCurrentMenuLoopOption);
    const filterable = filterOptions.filterable ?? false;
    const debounceTimeout = 'debounceTimeout' in filterOptions ? (filterOptions.debounceTimeout ?? 0) : 0;
    const defaultFilterValue = 'defaultFilterValue' in filterOptions ? filterOptions.defaultFilterValue : undefined;
    const manualFiltering = 'manualFiltering' in filterOptions ? filterOptions.manualFiltering : false;
    const staticChoices = Array.isArray(choices);
    let keepLooping = true;
    let forceLoop = false;
    const addDynamicChoices = (baseChoices) => {
        if (!addRetryOption && !exitCurrentSetting && !addExitProgramOption) {
            return baseChoices;
        }
        const dynamicChoices = [...baseChoices];
        if (dynamicChoices.length > 0) {
            dynamicChoices.push(menuSeparator);
        }
        if (addRetryOption) {
            dynamicChoices.push({
                name: typeof addRetryOption === 'object' ? addRetryOption.name : DEFAULT_RETRY_NAME,
                action: async () => {
                    forceLoop = true;
                }
            });
        }
        if (exitCurrentSetting) {
            dynamicChoices.push({
                name: typeof exitCurrentSetting === 'object' ? exitCurrentSetting.name : DEFAULT_LEAVE_MENU_NAME,
                action: async () => {
                    keepLooping = false;
                }
            });
        }
        if (addExitProgramOption) {
            dynamicChoices.push({
                name: typeof addExitProgramOption === 'object' ? addExitProgramOption.name : DEFAULT_EXIT_PROGRAM_NAME,
                action: async () => {
                    process.exit(0);
                }
            });
        }
        if ((!filterable || manualFiltering) && dynamicChoices.length > pageSize) {
            dynamicChoices.push(menuSeparator);
        }
        return dynamicChoices;
    };
    while (keepLooping) {
        forceLoop = false;
        let actionOrValue;
        let debounceNeeded = false;
        if (filterable) {
            let filterValue = '';
            if (manualFiltering) {
                const filterPromptName = typeof manualFiltering === 'object' && manualFiltering.name ? manualFiltering.name : DEFAULT_FILTER_NAME;
                filterValue = (await ask(filterPromptName, defaultFilterValue)) ?? '';
            }
            const filterChoices = async (inputValue) => {
                if (debounceTimeout > 0 && debounceNeeded) {
                    await new Promise((resolve) => {
                        setTimeout(resolve, debounceTimeout);
                    });
                }
                debounceNeeded = true;
                const effectiveInput = inputValue === undefined ? defaultFilterValue : inputValue;
                const dynamicSourceChoices = staticChoices ? choices : await choices(effectiveInput);
                const sourceChoices = [...dynamicSourceChoices];
                if (!effectiveInput || !staticChoices) {
                    return mapChoiceItems(addDynamicChoices(sourceChoices));
                }
                const normalizedInput = effectiveInput.toLowerCase();
                const filtered = sourceChoices.filter((choice) => {
                    if (isSeparator(choice)) {
                        return false;
                    }
                    const nameMatch = choice.name.toLowerCase().includes(normalizedInput);
                    const descriptionMatch = searchDescription && typeof choice.description === 'string'
                        ? choice.description.toLowerCase().includes(normalizedInput)
                        : false;
                    return nameMatch || descriptionMatch;
                });
                return mapChoiceItems(addDynamicChoices(filtered));
            };
            if (filterValue) {
                actionOrValue = await select({
                    message,
                    choices: await filterChoices(filterValue),
                    pageSize
                });
            }
            else {
                actionOrValue = await search({
                    message,
                    source: filterChoices,
                    pageSize
                });
            }
        }
        else {
            const resolvedChoices = staticChoices ? choices : await choices();
            actionOrValue = await select({
                message,
                choices: mapChoiceItems(addDynamicChoices([...resolvedChoices])),
                pageSize
            });
        }
        if (typeof actionOrValue === 'function') {
            const actionResult = await actionOrValue();
            if (actionResult === false) {
                keepLooping = false;
            }
        }
        else if (!repeatMenu) {
            return actionOrValue;
        }
        if (!repeatMenu && !forceLoop) {
            keepLooping = false;
        }
    }
};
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
export const multiSelectMenu = async (message, choices, { pageSize = DEFAULT_PAGE_SIZE } = {}) => {
    const selectedActionsAndValues = await checkbox({
        message,
        choices: choices.map((choice) => {
            if (isSeparator(choice)) {
                return new Separator();
            }
            return {
                name: choice.name,
                value: getPromptValue(choice),
                checked: choice.checked,
                description: choice.description,
                disabled: choice.disabled
            };
        }),
        pageSize
    });
    for (const actionOrValue of selectedActionsAndValues) {
        if (typeof actionOrValue === 'function') {
            await actionOrValue();
        }
    }
    return selectedActionsAndValues.filter((value) => typeof value !== 'function');
};
/**
 * Shows a prompt to ask the user for a password or other secret.
 *
 * @param message Message to show in the prompt.
 * @param mask Mask to use for the password. `true` uses `*` (default).
 * @returns Promise with the entered secret.
 */
export const askSecret = async (message, mask = true) => {
    const secretMask = mask === true ? '*' : mask;
    return password({
        message,
        mask: secretMask
    });
};
