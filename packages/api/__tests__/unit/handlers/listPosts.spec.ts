import type { Post } from '@app/core/schemas/postSchema';
import examplePosts from '@app/testing/fixtures/examplePosts';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { mock, mockFn, mockReset } from 'vitest-mock-extended';

import type { PrismaClient } from '../../../src/generated/prisma/client.js';
import listPosts from '../../../src/handlers/listPosts.js';

const [firstPost] = examplePosts;

type HandlerParameters = Parameters<typeof listPosts>;

const prisma = await vi.hoisted(async () => {
  const { mockDeep } = await import('vitest-mock-extended');

  return mockDeep<PrismaClient>();
});

vi.mock(import('../../../src/prisma.js'), () => ({
  default: prisma,
}));

const posts: Post[] = [firstPost];

beforeEach(() => {
  mockReset(prisma);
});

describe('list posts handler', () => {
  it('responds with every post ordered by id', async () => {
    prisma.post.findMany.mockResolvedValue(posts);

    const response = mock<HandlerParameters[1]>();

    await listPosts(
      mock<HandlerParameters[0]>(),
      response,
      mockFn<HandlerParameters[2]>(),
    );

    expect(prisma.post.findMany).toHaveBeenCalledExactlyOnceWith({
      orderBy: { id: 'asc' },
    });
    expect(response.json).toHaveBeenCalledExactlyOnceWith(posts);
  });

  it('rejects when the database fails', async () => {
    const error = new Error('Connection lost');

    prisma.post.findMany.mockRejectedValue(error);

    await expect(
      listPosts(
        mock<HandlerParameters[0]>(),
        mock<HandlerParameters[1]>(),
        mockFn<HandlerParameters[2]>(),
      ),
    ).rejects.toBe(error);
  });
});
