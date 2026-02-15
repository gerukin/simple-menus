import js from '@eslint/js'
import tsParser from '@typescript-eslint/parser'
import tsPlugin from '@typescript-eslint/eslint-plugin'
import eslintConfigPrettier from 'eslint-config-prettier'

export default [
	{
		ignores: ['dist/**', 'node_modules/**', 'reference-please-deleteme.ts']
	},
	js.configs.recommended,
	{
		files: ['**/*.ts'],
		languageOptions: {
			parser: tsParser,
			ecmaVersion: 'latest',
			sourceType: 'module',
			globals: {
				process: 'readonly'
			}
		},
		plugins: {
			'@typescript-eslint': tsPlugin
		},
		rules: {
			'no-unused-vars': 'off',
			'no-undef': 'off',
			...tsPlugin.configs.recommended.rules
		}
	},
	{
		files: ['tests/**/*.ts'],
		languageOptions: {
			globals: {
				beforeEach: 'readonly',
				describe: 'readonly',
				expect: 'readonly',
				it: 'readonly',
				vi: 'readonly'
			}
		}
	},
	eslintConfigPrettier
]
