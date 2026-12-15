import { defineConfig, mergeConfig } from 'vitest/config';

import baseConfig from '../../vitest.base.ts';
import viteConfig from './vite.config.ts';

export default mergeConfig(
  mergeConfig(viteConfig, baseConfig),
  defineConfig({
    test: {
      environment: 'jsdom',
      globals: true,
      setupFiles: ['@testing-library/jest-dom/vitest'],
    },
  }),
);
