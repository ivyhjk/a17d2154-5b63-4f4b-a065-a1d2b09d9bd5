import type { Post } from '@app/core/schemas/postSchema';
import examplePosts from '@app/testing/fixtures/examplePosts';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { mock, mockFn, type MockProxy, mockReset } from 'vitest-mock-extended';

import {
  Prisma,
  type PrismaClient,
} from '../../../src/generated/prisma/client.js';
import deletePost from '../../../src/handlers/deletePost.js';

const [firstPost] = examplePosts;

type HandlerParameters = Parameters<typeof deletePost>;
type HandlerResponse = HandlerParameters[1];

const prisma = await vi.hoisted(async () => {
  const { mockDeep } = await import('vitest-mock-extended');

  return mockDeep<PrismaClient>();
});

vi.mock(import('../../../src/prisma.js'), () => ({
  default: prisma,
}));

const post: Post = firstPost;

function createResponse(): MockProxy<HandlerResponse> & HandlerResponse {
  const response = mock<HandlerResponse>();

  response.status.mockReturnValue(response);

  return response;
}

async function callDeletePost(
  id: string,
  response: HandlerResponse,
): Promise<void> {
  await deletePost(
    mock<HandlerParameters[0]>({ params: { id } }),
    response,
    mockFn<HandlerParameters[2]>(),
  );
}

beforeEach(() => {
  mockReset(prisma);
});

describe('delete post handler', () => {
  it('deletes the post and responds with it', async () => {
    prisma.post.delete.mockResolvedValue(post);

    const response = createResponse();

    await callDeletePost('1', response);

    expect(prisma.post.delete).toHaveBeenCalledExactlyOnceWith({
      where: { id: 1 },
    });
    expect(response.json).toHaveBeenCalledExactlyOnceWith(post);
  });

  it('responds 400 without deleting anything when the id is invalid', async () => {
    const response = createResponse();

    await callDeletePost('abc', response);

    expect(prisma.post.delete).not.toHaveBeenCalled();
    expect(response.status).toHaveBeenCalledExactlyOnceWith(400);
  });

  it('responds 404 when the post does not exist', async () => {
    prisma.post.delete.mockRejectedValue(
      new Prisma.PrismaClientKnownRequestError('Record not found', {
        clientVersion: Prisma.prismaVersion.client,
        code: 'P2025',
      }),
    );

    const response = createResponse();

    await callDeletePost('99', response);

    expect(response.status).toHaveBeenCalledExactlyOnceWith(404);
    expect(response.json).toHaveBeenCalledExactlyOnceWith({
      error: 'Post 99 not found',
    });
  });

  it('rejects on any other database error', async () => {
    const error = new Error('Connection lost');

    prisma.post.delete.mockRejectedValue(error);

    await expect(callDeletePost('1', createResponse())).rejects.toBe(error);
  });
});
