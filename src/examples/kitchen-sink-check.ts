import {
	buildKitchenSinkScenarios,
	expectedKitchenSinkScenarioCount,
	type KitchenSinkScenario
} from './kitchen-sink-scenarios.js'

const assert = (condition: boolean, message: string): void => {
	if (!condition) {
		throw new Error(message)
	}
}

const keyForScenario = (scenario: KitchenSinkScenario): string =>
	[
		scenario.meta.repeatMenu ? 'repeat-on' : 'repeat-off',
		`retry-${scenario.meta.retry}`,
		`leave-${scenario.meta.exitCurrent}`,
		`exit-${scenario.meta.exitProgram}`,
		`separator-${scenario.meta.separator}`
	].join('__')

const runKitchenSinkChecks = (): void => {
	const scenarios = buildKitchenSinkScenarios()
	assert(
		scenarios.length === expectedKitchenSinkScenarioCount,
		`Expected ${expectedKitchenSinkScenarioCount} scenarios, found ${scenarios.length}.`
	)

	const ids = new Set<string>()
	const keys = new Set<string>()

	for (const scenario of scenarios) {
		assert(!ids.has(scenario.id), `Duplicate scenario id detected: ${scenario.id}`)
		ids.add(scenario.id)

		const key = keyForScenario(scenario)
		assert(!keys.has(key), `Duplicate scenario combination detected: ${key}`)
		keys.add(key)
	}

	assert(
		keys.size === expectedKitchenSinkScenarioCount,
		`Expected ${expectedKitchenSinkScenarioCount} unique combinations, found ${keys.size}.`
	)

	console.log(`Kitchen sink check passed: ${keys.size} unique menu combinations.`)
}

runKitchenSinkChecks()
