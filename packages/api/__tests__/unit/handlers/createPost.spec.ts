import type { Post } from '@app/core/schemas/postSchema';
import examplePosts from '@app/testing/fixtures/examplePosts';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { mock, mockFn, type MockProxy, mockReset } from 'vitest-mock-extended';

import type { PrismaClient } from '../../../src/generated/prisma/client.js';
import createPost from '../../../src/handlers/createPost.js';

const thirdPost = examplePosts[2];

type HandlerParameters = Parameters<typeof createPost>;
type HandlerResponse = HandlerParameters[1];

const prisma = await vi.hoisted(async () => {
  const { mockDeep } = await import('vitest-mock-extended');

  return mockDeep<PrismaClient>();
});

vi.mock(import('../../../src/prisma.js'), () => ({
  default: prisma,
}));

const post: Post = thirdPost;

function createResponse(): MockProxy<HandlerResponse> & HandlerResponse {
  const response = mock<HandlerResponse>();

  response.status.mockReturnValue(response);

  return response;
}

async function callCreatePost(
  body: unknown,
  response: HandlerResponse,
): Promise<void> {
  await createPost(
    mock<HandlerParameters[0]>({ body }),
    response,
    mockFn<HandlerParameters[2]>(),
  );
}

beforeEach(() => {
  mockReset(prisma);
});

describe('create post handler', () => {
  it('stores the trimmed post and responds 201 with it', async () => {
    prisma.post.create.mockResolvedValue(post);

    const response = createResponse();

    await callCreatePost(
      {
        description: ` ${thirdPost.description} `,
        name: ` ${thirdPost.name} `,
      },
      response,
    );

    expect(prisma.post.create).toHaveBeenCalledExactlyOnceWith({
      data: { description: thirdPost.description, name: thirdPost.name },
    });
    expect(response.status).toHaveBeenCalledExactlyOnceWith(201);
    expect(response.json).toHaveBeenCalledExactlyOnceWith(post);
  });

  it('responds 422 without storing anything when the body is invalid', async () => {
    const response = createResponse();

    await callCreatePost({ name: thirdPost.name }, response);

    expect(prisma.post.create).not.toHaveBeenCalled();
    expect(response.status).toHaveBeenCalledExactlyOnceWith(422);
    expect(response.json).toHaveBeenCalledExactlyOnceWith({
      error: 'name and description must be non-empty strings',
    });
  });

  it('rejects when the database fails', async () => {
    const error = new Error('Connection lost');

    prisma.post.create.mockRejectedValue(error);

    await expect(
      callCreatePost(
        { description: thirdPost.description, name: thirdPost.name },
        createResponse(),
      ),
    ).rejects.toBe(error);
  });
});
