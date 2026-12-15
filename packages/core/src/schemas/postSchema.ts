import { z } from 'zod';

export const postSchema = z.object({
  description: z.string(),
  id: z.number().int().positive(),
  name: z.string(),
});

export type Post = z.infer<typeof postSchema>;
