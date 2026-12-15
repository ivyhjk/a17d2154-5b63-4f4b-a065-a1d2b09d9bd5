import examplePosts from '@app/testing/fixtures/examplePosts';
import { describe, expect, it } from 'vitest';

import postsSlice, {
  type PostsState,
} from '../../../../src/store/slices/postsSlice.js';
import addPost from '../../../../src/store/thunks/addPost.js';
import loadPosts from '../../../../src/store/thunks/loadPosts.js';
import removePost from '../../../../src/store/thunks/removePost.js';

const [firstPost, secondPost, thirdPost] = examplePosts;

const REQUEST_ID = 'request-id';

const newPostInput = {
  description: thirdPost.description,
  name: thirdPost.name,
};

function loadedState(): PostsState {
  return {
    items: [firstPost, secondPost],
    loadStatus: 'succeeded',
    searchTerm: '',
  };
}

describe('posts reducer while loading', () => {
  it('starts empty, idle and without a filter', () => {
    expect(postsSlice.reducer(undefined, { type: 'unknown' })).toStrictEqual({
      items: [],
      loadStatus: 'idle',
      searchTerm: '',
    });
  });

  it('marks the list as loading while it is requested', () => {
    const state = postsSlice.reducer(undefined, loadPosts.pending(REQUEST_ID));

    expect(state.loadStatus).toBe('loading');
  });

  it('stores the loaded posts', () => {
    const state = postsSlice.reducer(
      undefined,
      loadPosts.fulfilled([firstPost, secondPost], REQUEST_ID),
    );

    expect(state).toStrictEqual(loadedState());
  });

  it('marks the list as failed when loading fails', () => {
    const state = postsSlice.reducer(
      undefined,
      loadPosts.rejected(new Error('Failure'), REQUEST_ID),
    );

    expect(state.loadStatus).toBe('failed');
  });
});

describe('posts reducer changes', () => {
  it('stores the applied name filter', () => {
    const state = postsSlice.reducer(
      loadedState(),
      postsSlice.actions.setSearchTerm('post 1'),
    );

    expect(state.searchTerm).toBe('post 1');
  });

  it('appends a created post', () => {
    const createdPost = { ...newPostInput, id: 3 };
    const state = postsSlice.reducer(
      loadedState(),
      addPost.fulfilled(createdPost, REQUEST_ID, newPostInput),
    );

    expect(state.items).toStrictEqual([firstPost, secondPost, createdPost]);
  });

  it('removes a deleted post', () => {
    const state = postsSlice.reducer(
      loadedState(),
      removePost.fulfilled(firstPost, REQUEST_ID, 1),
    );

    expect(state.items).toStrictEqual([secondPost]);
  });
});
