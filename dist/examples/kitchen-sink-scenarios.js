import { menuSeparator } from '../index.js';
const REPEAT_MENU_VARIANTS = [false, true];
const RETRY_VARIANTS = ['off', 'default', 'custom'];
const EXIT_CURRENT_VARIANTS = ['off', 'default', 'custom'];
const EXIT_PROGRAM_VARIANTS = ['off', 'default', 'custom'];
const SEPARATOR_VARIANTS = ['none', 'undefined', 'symbol'];
const toExitSetting = (variant, customName) => {
    if (variant === 'off') {
        return false;
    }
    if (variant === 'default') {
        return true;
    }
    return { name: customName };
};
const toRetrySetting = (variant, customName) => {
    if (variant === 'off') {
        return false;
    }
    if (variant === 'default') {
        return true;
    }
    return { name: customName };
};
const describeRepeat = (repeatMenu) => (repeatMenu ? 'repeat:on' : 'repeat:off');
const describeVariant = (name, variant) => `${name}:${variant}`;
const createScenarioName = (index, repeatMenu, retry, exitCurrent, exitProgram, separator) => `#${String(index + 1).padStart(3, '0')} ${describeRepeat(repeatMenu)} ${describeVariant('retry', retry)} ${describeVariant('leave', exitCurrent)} ${describeVariant('exit', exitProgram)} ${describeVariant('sep', separator)}`;
const createScenarioId = (repeatMenu, retry, exitCurrent, exitProgram, separator) => [
    repeatMenu ? 'repeat-on' : 'repeat-off',
    `retry-${retry}`,
    `leave-${exitCurrent}`,
    `exit-${exitProgram}`,
    `separator-${separator}`
].join('__');
const createScenarioDescription = (repeatMenu, retry, exitCurrent, exitProgram, separator) => [
    `repeatMenu=${repeatMenu}`,
    `addRetryOption=${retry}`,
    `addExitCurrentMenuLoopOption=${exitCurrent}`,
    `addExitProgramOption=${exitProgram}`,
    `separator=${separator}`
].join(', ');
export const buildKitchenSinkScenarios = () => {
    const scenarios = [];
    for (const repeatMenu of REPEAT_MENU_VARIANTS) {
        for (const retry of RETRY_VARIANTS) {
            for (const exitCurrent of EXIT_CURRENT_VARIANTS) {
                for (const exitProgram of EXIT_PROGRAM_VARIANTS) {
                    for (const separator of SEPARATOR_VARIANTS) {
                        const index = scenarios.length;
                        scenarios.push({
                            id: createScenarioId(repeatMenu, retry, exitCurrent, exitProgram, separator),
                            name: createScenarioName(index, repeatMenu, retry, exitCurrent, exitProgram, separator),
                            description: createScenarioDescription(repeatMenu, retry, exitCurrent, exitProgram, separator),
                            separatorVariant: separator,
                            options: {
                                repeatMenu,
                                addRetryOption: toRetrySetting(retry, 'Retry (custom name)'),
                                addExitCurrentMenuOption: toExitSetting(exitCurrent, 'Leave this menu (custom name)'),
                                addExitProgramOption: toExitSetting(exitProgram, 'Exit program (custom name)')
                            },
                            meta: {
                                repeatMenu,
                                retry,
                                exitCurrent,
                                exitProgram,
                                separator
                            }
                        });
                    }
                }
            }
        }
    }
    return scenarios;
};
export const kitchenSinkScenarios = buildKitchenSinkScenarios();
export const expectedKitchenSinkScenarioCount = REPEAT_MENU_VARIANTS.length *
    RETRY_VARIANTS.length *
    EXIT_CURRENT_VARIANTS.length *
    EXIT_PROGRAM_VARIANTS.length *
    SEPARATOR_VARIANTS.length;
export const createSampleMenuChoices = (separatorVariant) => {
    const separatorChoice = separatorVariant === 'none' ? [] : separatorVariant === 'undefined' ? [undefined] : [menuSeparator];
    return [
        {
            name: 'Action: log a message',
            description: 'Runs a sample async action and returns to the menu loop if enabled.',
            action: async () => {
                console.log('Sample action executed.');
            }
        },
        ...separatorChoice,
        {
            name: 'Value: return "selected-value"',
            description: 'Demonstrates value-based choice returns when repeatMenu is disabled.',
            value: 'selected-value'
        },
        {
            name: 'Disabled sample choice',
            description: 'Demonstrates disabled rendering.',
            disabled: 'Disabled on purpose'
        },
        {
            name: 'Action: return false (leave current loop)',
            description: 'Demonstrates the action contract that exits a repeating menu.',
            action: () => false
        }
    ];
};
