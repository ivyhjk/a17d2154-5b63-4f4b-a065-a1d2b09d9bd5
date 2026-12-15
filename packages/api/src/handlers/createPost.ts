import type { ApiErrorResponse } from '@app/core/schemas/apiErrorResponseSchema';
import { createPostInputSchema } from '@app/core/schemas/createPostInputSchema';
import type { Post } from '@app/core/schemas/postSchema';
import type { RequestHandler } from 'express';

import HTTP_STATUS from '../constants/httpStatus.js';
import prisma from '../prisma.js';

const createPost: RequestHandler<
  Record<string, never>,
  Post | ApiErrorResponse,
  unknown
> = async (request, response) => {
  const input = createPostInputSchema.safeParse(request.body);

  if (!input.success) {
    return response
      .status(HTTP_STATUS.UNPROCESSABLE_CONTENT)
      .json({ error: 'name and description must be non-empty strings' });
  }

  const post = await prisma.post.create({ data: input.data });
  return response.status(HTTP_STATUS.CREATED).json(post);
};

export default createPost;
