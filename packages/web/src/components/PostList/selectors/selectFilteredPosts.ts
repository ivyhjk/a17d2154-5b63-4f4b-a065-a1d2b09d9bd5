import type { Post } from '@app/core/schemas/postSchema';
import { createSelector } from '@reduxjs/toolkit';

import type { RootState } from '../../../store/store.js';
import normalizeSearchTerm from '../utils/normalizeSearchTerm.js';

// local filter
const selectFilteredPosts = createSelector(
  [
    (state: RootState): Post[] => state.posts.items,
    (state: RootState): string => state.posts.searchTerm,
  ],
  (posts, searchTerm) => {
    const normalizedFilter = normalizeSearchTerm(searchTerm);

    if (normalizedFilter === '') {
      return posts;
    }

    return posts.filter(
      (post) =>
        post.name.toLowerCase().includes(normalizedFilter) ||
        post.description.toLowerCase().includes(normalizedFilter),
    );
  },
);

export default selectFilteredPosts;
