import { z } from 'zod';

export const createPostInputSchema = z.object({
  description: z.string().trim().min(1),
  name: z.string().trim().min(1),
});

export type CreatePostInput = z.infer<typeof createPostInputSchema>;
