import cors from 'cors';
import express, { type Express } from 'express';

import errorHandler from './middlewares/errorHandler.js';
import postsRouter from './routes/postsRouter.js';

export default function createApp(corsOrigin: string): Express {
  const app = express();
  app.use(cors({ origin: corsOrigin }));
  app.use(express.json());
  app.use('/api/posts', postsRouter);
  app.use(errorHandler);
  return app;
}
