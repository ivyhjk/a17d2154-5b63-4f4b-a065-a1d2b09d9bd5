import type { Post } from '@app/core/schemas/postSchema';
import examplePosts from '@app/testing/fixtures/examplePosts';
import { describe, expect, it } from 'vitest';

import selectFilteredPosts from '../../../../../src/components/PostList/selectors/selectFilteredPosts.js';
import type { RootState } from '../../../../../src/store/store.js';

const posts: Post[] = [...examplePosts];

function createState(searchTerm: string): RootState {
  return { posts: { items: posts, loadStatus: 'succeeded', searchTerm } };
}

function selectFilteredIds(searchTerm: string): number[] {
  return selectFilteredPosts(createState(searchTerm)).map((post) => post.id);
}

describe('filtered posts selector', () => {
  it.each(['', '   '])('returns every post for the filter %j', (filter) => {
    expect(selectFilteredPosts(createState(filter))).toBe(posts);
  });

  it('matches names ignoring case', () => {
    expect(selectFilteredIds('EXAMPLE POST 2')).toStrictEqual([2]);
  });

  it('matches part of a name and ignores surrounding spaces', () => {
    expect(selectFilteredIds('  post 3 ')).toStrictEqual([3]);
  });

  it('matches descriptions ignoring case', () => {
    expect(selectFilteredIds('EXAMPLE DESCRIPTION 1')).toStrictEqual([1]);
  });

  it('matches a post when only its description contains the filter', () => {
    expect(selectFilteredIds('description 2')).toStrictEqual([2]);
  });

  it('returns no posts when neither the name nor the description match', () => {
    expect(selectFilteredIds('Example post 4')).toStrictEqual([]);
  });
});
