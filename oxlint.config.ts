import pawnary from '@pawnary/oxlint-config';
import { defineConfig } from 'oxlint';

export default defineConfig({
  extends: [pawnary],
  overrides: [
    {
      files: [
        'packages/web/src/**/*.tsx',
        'packages/*/__tests__/**/[A-Z]*.spec.ts',
      ],
      rules: {
        'unicorn/filename-case': [
          'error',
          { case: 'pascalCase', ignore: [String.raw`^(index|main)\.tsx$`] },
        ],
      },
    },
    {
      files: ['packages/*/__tests__/**/*.spec.ts'],
      rules: {
        'typescript/unbound-method': 'off',
      },
    },
  ],
  rules: {
    'eslint/max-lines-per-function': 'off',
  },
});
