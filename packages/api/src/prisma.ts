import { PrismaPg } from '@prisma/adapter-pg';

import { PrismaClient } from './generated/prisma/client.js';
import readRequiredEnv from './utils/readRequiredEnv.js';

const prisma = new PrismaClient({
  adapter: new PrismaPg({
    connectionString: readRequiredEnv('BACKEND_DATABASE_URL'),
  }),
});

export default prisma;
