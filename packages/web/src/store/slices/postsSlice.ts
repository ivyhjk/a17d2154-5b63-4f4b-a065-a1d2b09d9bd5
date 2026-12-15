import type { Post } from '@app/core/schemas/postSchema';
import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

import addPost from '../thunks/addPost.js';
import loadPosts from '../thunks/loadPosts.js';
import removePost from '../thunks/removePost.js';

type LoadStatus = 'idle' | 'loading' | 'succeeded' | 'failed';

interface PostsState {
  items: Post[];
  loadStatus: LoadStatus;
  searchTerm: string;
}

const initialState: PostsState = {
  items: [],
  loadStatus: 'idle',
  searchTerm: '',
};

const postsSlice = createSlice({
  extraReducers: (builder) => {
    builder
      .addCase(loadPosts.pending, (state) => {
        state.loadStatus = 'loading';
      })
      .addCase(loadPosts.fulfilled, (state, action) => {
        state.loadStatus = 'succeeded';
        state.items = action.payload;
      })
      .addCase(loadPosts.rejected, (state) => {
        state.loadStatus = 'failed';
      })
      .addCase(addPost.fulfilled, (state, action) => {
        state.items.push(action.payload);
      })
      .addCase(removePost.fulfilled, (state, action) => {
        state.items = state.items.filter(
          (post) => post.id !== action.payload.id,
        );
      });
  },
  initialState,
  name: 'posts',
  reducers: {
    setSearchTerm(state, action: PayloadAction<string>) {
      state.searchTerm = action.payload;
    },
  },
});

export type { LoadStatus, PostsState };
export default postsSlice;
