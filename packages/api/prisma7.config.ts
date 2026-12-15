import { existsSync } from 'node:fs';
import process from 'node:process';
import { fileURLToPath, URL } from 'node:url';

import { defineConfig } from 'prisma/config';

const envFile = fileURLToPath(new URL('../../.env', import.meta.url));

if (existsSync(envFile)) {
  process.loadEnvFile(envFile);
}

export default defineConfig({
  datasource: { url: process.env['BACKEND_DATABASE_URL'] ?? '' },
});
