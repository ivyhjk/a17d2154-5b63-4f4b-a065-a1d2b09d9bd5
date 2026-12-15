import { combineReducers, configureStore } from '@reduxjs/toolkit';

import postsSlice from './slices/postsSlice.js';

const rootReducer = combineReducers({ posts: postsSlice.reducer });

export type RootState = ReturnType<typeof rootReducer>;
export type AppStore = ReturnType<typeof configureStore<RootState>>;
export type AppDispatch = AppStore['dispatch'];

export function createAppStore(): AppStore {
  return configureStore({ reducer: rootReducer });
}
