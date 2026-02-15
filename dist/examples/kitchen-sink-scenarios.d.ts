import { type ChoiceMenuItem, type ChoiceMenuOptions } from '../index.js';
type ExitVariant = 'off' | 'default' | 'custom';
type RetryVariant = 'off' | 'default' | 'custom';
type SeparatorVariant = 'none' | 'undefined' | 'symbol';
export type KitchenSinkScenario = {
    id: string;
    name: string;
    description: string;
    options: ChoiceMenuOptions;
    separatorVariant: SeparatorVariant;
    meta: {
        repeatMenu: boolean;
        retry: RetryVariant;
        exitCurrent: ExitVariant;
        exitProgram: ExitVariant;
        separator: SeparatorVariant;
    };
};
export declare const buildKitchenSinkScenarios: () => KitchenSinkScenario[];
export declare const kitchenSinkScenarios: KitchenSinkScenario[];
export declare const expectedKitchenSinkScenarioCount: number;
export declare const createSampleMenuChoices: (separatorVariant: SeparatorVariant) => ChoiceMenuItem[];
export {};
