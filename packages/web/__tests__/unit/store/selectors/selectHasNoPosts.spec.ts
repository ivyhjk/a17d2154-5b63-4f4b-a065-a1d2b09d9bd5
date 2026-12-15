import type { Post } from '@app/core/schemas/postSchema';
import examplePosts from '@app/testing/fixtures/examplePosts';
import { describe, expect, it } from 'vitest';

import selectHasNoPosts from '../../../../src/store/selectors/selectHasNoPosts.js';
import type { LoadStatus } from '../../../../src/store/slices/postsSlice.js';
import type { RootState } from '../../../../src/store/store.js';

function createState(loadStatus: LoadStatus, items: Post[]): RootState {
  return { posts: { items, loadStatus, searchTerm: '' } };
}

describe('no posts selector', () => {
  it('is true when the posts loaded and the list is empty', () => {
    expect(selectHasNoPosts(createState('succeeded', []))).toBe(true);
  });

  it('is false when the posts loaded and the list has posts', () => {
    expect(selectHasNoPosts(createState('succeeded', [...examplePosts]))).toBe(
      false,
    );
  });

  it.each(['idle', 'loading', 'failed'] as const)(
    'is false while the load status is %s',
    (loadStatus) => {
      expect(selectHasNoPosts(createState(loadStatus, []))).toBe(false);
    },
  );
});
