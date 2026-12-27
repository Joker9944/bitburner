import js from '@eslint/js'
import prettier from 'eslint-config-prettier'
import { defineConfig } from 'eslint/config'
import tsdoc from 'eslint-plugin-tsdoc'
import tseslint from 'typescript-eslint'

export default defineConfig(
	{ ignores: ['**/*.d.ts'] },
	js.configs.recommended,
	{
		files: ['src/**/*.ts'],
		extends: [tseslint.configs.recommended],
		plugins: { tsdoc },
		languageOptions: {
			parserOptions: { projectService: true },
		},
		rules: {
			'no-constant-condition': 'off',
			'@typescript-eslint/no-floating-promises': 'error',
			'@typescript-eslint/naming-convention': 'warn',
			'@typescript-eslint/no-deprecated': 'warn',
			'@typescript-eslint/consistent-type-imports': 'error',
			'tsdoc/syntax': 'error',
		},
	},
	prettier,
)
