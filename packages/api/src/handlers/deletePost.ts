import type { ApiErrorResponse } from '@app/core/schemas/apiErrorResponseSchema';
import type { Post } from '@app/core/schemas/postSchema';
import type { RequestHandler } from 'express';

import HTTP_STATUS from '../constants/httpStatus.js';
import prisma from '../prisma.js';
import isRecordNotFoundError from '../utils/isRecordNotFoundError.js';

const ID_PATTERN = /^[1-9]\d*$/u;

const deletePost: RequestHandler<
  { id: string },
  Post | ApiErrorResponse
> = async (request, response) => {
  if (!ID_PATTERN.test(request.params.id)) {
    return response
      .status(HTTP_STATUS.BAD_REQUEST)
      .json({ error: 'id must be a positive integer' });
  }

  const id = Number(request.params.id);
  try {
    const post = await prisma.post.delete({ where: { id } });
    return response.json(post);
  } catch (error) {
    if (!isRecordNotFoundError(error)) {
      throw error;
    }
    return response
      .status(HTTP_STATUS.NOT_FOUND)
      .json({ error: `Post ${id} not found` });
  }
};

export default deletePost;
