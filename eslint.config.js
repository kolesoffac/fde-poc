import js from '@eslint/js';
import globals from 'globals';
import tseslint from 'typescript-eslint';

// Only TypeScript sources are linted here. `.vue` files are covered by vue-tsc,
// generated Prisma client and build output are excluded.
export default tseslint.config(
  {
    ignores: [
      '**/node_modules/**',
      '**/client/dist/**',
      '**/server/src/generated/**',
      '**/*.vue',
    ],
  },
  { languageOptions: { globals: { ...globals.node, ...globals.browser } } },
  {
    files: ['**/*.ts'],
    extends: [js.configs.recommended, ...tseslint.configs.recommended],
    rules: {
      '@typescript-eslint/no-explicit-any': 'off',
    },
  },
);
