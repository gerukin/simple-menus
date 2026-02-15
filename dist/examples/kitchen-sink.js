import { ask, askSecret, askYesNo, multiSelectMenu, selectMenu } from '../index.js';
import { createSampleMenuChoices, kitchenSinkScenarios } from './kitchen-sink-scenarios.js';
const runScenario = async (scenario) => {
    console.log(`\nRunning scenario ${scenario.name}`);
    console.log(`Configuration: ${scenario.description}`);
    if (scenario.options.addExitProgramOption) {
        console.log('Note: choosing the exit-program option inside this scenario will terminate this process.');
    }
    const result = await selectMenu(`Sample menu (${scenario.id})`, createSampleMenuChoices(scenario.separatorVariant), scenario.options);
    if (result !== undefined) {
        console.log(`Scenario returned value: ${String(result)}`);
    }
};
const runCombinationMatrix = async () => {
    const scenarioChoices = kitchenSinkScenarios.map((scenario) => ({
        name: scenario.name,
        description: scenario.description,
        action: async () => {
            await runScenario(scenario);
        }
    }));
    await selectMenu('Kitchen sink: combination matrix', scenarioChoices, {
        repeatMenu: true,
        addExitCurrentMenuOption: { name: 'Back to kitchen sink main menu' }
    });
};
const runFilterableStaticDemo = async () => {
    const selected = await selectMenu('Filter demo (type to filter)', [
        { name: 'Alpha option', description: 'first letter', value: 'alpha' },
        { name: 'Bravo option', description: 'contains keyword needle', value: 'bravo' },
        { name: 'Charlie option', description: 'third option', value: 'charlie' }
    ], { filterable: true, searchDescription: true, pageSize: 5 });
    console.log(`Filter demo returned: ${String(selected)}`);
};
const runFilterableManualDemo = async () => {
    const selected = await selectMenu('Manual filter demo', [
        { name: 'Green', value: 'green' },
        { name: 'Blue', value: 'blue' },
        { name: 'Red', value: 'red' }
    ], {
        filterable: true,
        manualFiltering: { name: 'Enter color filter:' },
        defaultFilterValue: 'e'
    });
    console.log(`Manual filter demo returned: ${String(selected)}`);
};
const runDynamicSourceFilterDemo = async () => {
    const selected = await selectMenu('Dynamic source filter demo', async (inputValue) => {
        const source = ['Sapphire', 'Ruby', 'Emerald', 'Amethyst'];
        const query = (inputValue ?? '').trim().toLowerCase();
        const filtered = query ? source.filter((item) => item.toLowerCase().includes(query)) : source;
        return filtered.map((item) => ({
            name: item,
            description: `Dynamic result for query "${query || '<empty>'}"`,
            value: item.toLowerCase()
        }));
    }, {
        filterable: true,
        debounceTimeout: 150
    });
    console.log(`Dynamic filter demo returned: ${String(selected)}`);
};
const runMultiSelectDemo = async () => {
    const selectedValues = await multiSelectMenu('Multi-select demo', [
        {
            name: 'Run sample action',
            description: 'Executes an action before returning selected values.',
            action: async () => {
                console.log('Multi-select action executed.');
            },
            checked: true
        },
        {
            name: 'Select value: one',
            value: 1
        },
        {
            name: 'Select value: two',
            value: 2
        }
    ]);
    console.log(`Multi-select returned values: ${JSON.stringify(selectedValues)}`);
};
const runPromptDemo = async () => {
    const label = await ask('Type any label for this prompt demo:', 'demo');
    const continueDemo = await askYesNo('Continue to secret prompt?', true);
    if (continueDemo) {
        const secret = await askSecret('Type a secret token (masked):');
        console.log(`Prompt demo completed. Label=${label ?? '<empty>'}, secret-length=${secret.length}`);
        return;
    }
    console.log(`Prompt demo completed. Label=${label ?? '<empty>'}, skipped secret prompt.`);
};
const runKitchenSink = async () => {
    console.log('simple-menus kitchen sink');
    console.log(`Loaded ${kitchenSinkScenarios.length} combination scenarios.`);
    console.log('Use this runner to visually inspect menu behavior and prompt wrappers.');
    const continueToScenarios = await askYesNo('Open kitchen sink?', true);
    if (!continueToScenarios) {
        return;
    }
    await selectMenu('Kitchen sink: choose a demo', [
        {
            name: 'Browse combination matrix',
            description: 'Inspect repeat/retry/exit/separator combinations.',
            action: async () => {
                await runCombinationMatrix();
            }
        },
        {
            name: 'Demo: filterable static menu',
            description: 'Uses inquirer search with static choices and description matching.',
            action: async () => {
                await runFilterableStaticDemo();
            }
        },
        {
            name: 'Demo: manual filtering mode',
            description: 'Prompts for filter text first, then opens a select menu.',
            action: async () => {
                await runFilterableManualDemo();
            }
        },
        {
            name: 'Demo: dynamic source filtering',
            description: 'Uses a choice provider function with debounce and server-like filtering.',
            action: async () => {
                await runDynamicSourceFilterDemo();
            }
        },
        {
            name: 'Demo: multi-select menu',
            description: 'Mixes action-based items and value-based items.',
            action: async () => {
                await runMultiSelectDemo();
            }
        },
        {
            name: 'Demo: ask / askYesNo / askSecret',
            description: 'Runs the prompt wrappers one after another.',
            action: async () => {
                await runPromptDemo();
            }
        }
    ], {
        repeatMenu: true,
        addExitCurrentMenuOption: { name: 'Close kitchen sink' }
    });
};
runKitchenSink().catch((error) => {
    console.error(error);
    process.exit(1);
});
