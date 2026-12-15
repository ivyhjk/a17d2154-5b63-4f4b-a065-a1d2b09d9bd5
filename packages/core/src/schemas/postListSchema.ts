import { z } from 'zod';

import { postSchema } from './postSchema.ts';

export const postListSchema = z.array(postSchema);

export type PostList = z.infer<typeof postListSchema>;
