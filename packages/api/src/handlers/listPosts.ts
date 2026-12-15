import type { Post } from '@app/core/schemas/postSchema';
import type { RequestHandler } from 'express';

import prisma from '../prisma.js';

const listPosts: RequestHandler<Record<string, never>, Post[]> = async (
  _request,
  response,
) => {
  const posts = await prisma.post.findMany({ orderBy: { id: 'asc' } });

  return response.json(posts);
};

export default listPosts;
