import { type Post, postSchema } from '@app/core/schemas/postSchema';
import examplePosts from '@app/testing/fixtures/examplePosts';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import HttpClient from '../../../src/api/httpClient.js';

const [firstPost, secondPost] = examplePosts;

const post: Post = firstPost;

const fetchMock = vi.fn<typeof globalThis.fetch>();
const client = new HttpClient('/api');

beforeEach(() => {
  fetchMock.mockReset();
  vi.stubGlobal('fetch', fetchMock);
});

describe('http client requests', () => {
  it('sends GET requests to the base url and returns the body', async () => {
    fetchMock.mockResolvedValue(globalThis.Response.json(post));

    await expect(
      client.get<Post>('/posts/1', postSchema),
    ).resolves.toStrictEqual(post);

    expect(fetchMock).toHaveBeenCalledWith('/api/posts/1', { method: 'GET' });
  });

  it('sends POST requests with a JSON body', async () => {
    fetchMock.mockResolvedValue(globalThis.Response.json(post));

    await expect(
      client.post<Post>('/posts', { name: secondPost.name }, postSchema),
    ).resolves.toStrictEqual(post);

    expect(fetchMock).toHaveBeenCalledWith('/api/posts', {
      body: JSON.stringify({ name: secondPost.name }),
      headers: { 'Content-Type': 'application/json' },
      method: 'POST',
    });
  });

  it('sends DELETE requests', async () => {
    fetchMock.mockResolvedValue(globalThis.Response.json(post));

    await expect(
      client.delete<Post>('/posts/1', postSchema),
    ).resolves.toStrictEqual(post);

    expect(fetchMock).toHaveBeenCalledWith('/api/posts/1', {
      method: 'DELETE',
    });
  });
});

describe('http client errors', () => {
  it('throws the API error message when the request fails', async () => {
    fetchMock.mockResolvedValue(
      globalThis.Response.json({ error: 'Not found' }, { status: 404 }),
    );

    await expect(client.get<Post>('/posts/9', postSchema)).rejects.toThrow(
      'Not found',
    );
  });

  it('throws when the body does not have the expected type', async () => {
    fetchMock.mockResolvedValue(globalThis.Response.json({ id: 'one' }));

    await expect(client.get<Post>('/posts/1', postSchema)).rejects.toThrow(
      'Unexpected response from /posts/1',
    );
  });
});
