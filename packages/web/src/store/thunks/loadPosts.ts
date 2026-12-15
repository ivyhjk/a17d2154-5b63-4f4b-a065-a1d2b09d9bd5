import { postListSchema } from '@app/core/schemas/postListSchema';
import type { Post } from '@app/core/schemas/postSchema';

import apiClient from '../../api/apiClient.js';
import createAppAsyncThunk from './utils/createAppAsyncThunk.js';

const loadPosts = createAppAsyncThunk<Post[]>(
  'posts/load',
  // oxlint-disable-next-line typescript/promise-function-async
  () => apiClient.get<Post[]>('/posts', postListSchema),
  {
    condition: (_arg, { getState }) => getState().posts.loadStatus === 'idle',
  },
);

export default loadPosts;
