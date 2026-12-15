import type { CreatePostInput } from '@app/core/schemas/createPostInputSchema';
import { type Post, postSchema } from '@app/core/schemas/postSchema';

import apiClient from '../../api/apiClient.js';
import createAppAsyncThunk from './utils/createAppAsyncThunk.js';

const addPost = createAppAsyncThunk<Post, CreatePostInput>(
  'posts/add',
  // oxlint-disable-next-line typescript/promise-function-async
  (input) => apiClient.post<Post>('/posts', input, postSchema),
);

export default addPost;
