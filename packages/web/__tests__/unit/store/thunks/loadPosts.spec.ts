import examplePosts from '@app/testing/fixtures/examplePosts';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { createAppStore } from '../../../../src/store/store.js';
import loadPosts from '../../../../src/store/thunks/loadPosts.js';

const [firstPost] = examplePosts;

const posts = [firstPost];
const fetchMock = vi.fn<typeof globalThis.fetch>();

beforeEach(() => {
  fetchMock.mockReset();
  vi.stubGlobal('fetch', fetchMock);
});

describe('posts loading thunk', () => {
  it('requests GET /api/posts and stores the result', async () => {
    fetchMock.mockResolvedValueOnce(globalThis.Response.json(posts));

    const store = createAppStore();

    await store.dispatch(loadPosts());

    expect(fetchMock).toHaveBeenCalledWith(
      `${import.meta.env.VITE_API_URL}/posts`,
      { method: 'GET' },
    );
    expect(store.getState().posts.items).toStrictEqual(posts);
  });

  it('requests the post list only once per store', async () => {
    fetchMock.mockResolvedValueOnce(globalThis.Response.json(posts));

    const store = createAppStore();

    await Promise.all([
      store.dispatch(loadPosts()),
      store.dispatch(loadPosts()),
    ]);

    await store.dispatch(loadPosts());

    expect(fetchMock).toHaveBeenCalledOnce();
  });
});
