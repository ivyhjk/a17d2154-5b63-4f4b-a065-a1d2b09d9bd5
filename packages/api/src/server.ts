import { stdout } from 'node:process';

import createApp from './app.js';
import readRequiredEnv from './utils/readRequiredEnv.js';

const port = Number(readRequiredEnv('BACKEND_PORT'));
const app = createApp(readRequiredEnv('BACKEND_CORS_ORIGIN'));

app.listen(port, (error?: Error) => {
  if (error !== undefined) {
    throw error;
  }
  stdout.write(`API listening on http://localhost:${port}\n`);
});
