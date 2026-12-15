import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['__tests__/{unit,integration}/**/*.spec.ts'],
    passWithNoTests: true,
    restoreMocks: true,
    unstubEnvs: true,
    unstubGlobals: true,
  },
});
