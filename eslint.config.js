import js from '@eslint/js';
import jsdoc from 'eslint-plugin-jsdoc';
import svelte from 'eslint-plugin-svelte';
import globals from 'globals';

export default [
  { ignores: ['dist/', 'test-results/', 'playwright-report/', '.tmp/'] },
  js.configs.recommended,
  jsdoc.configs['flat/recommended-typescript-flavor'],
  ...svelte.configs.recommended,
  {
    languageOptions: { globals: { ...globals.browser, ...globals.node } },
    rules: { 'jsdoc/tag-lines': 'off' },
  },
];
