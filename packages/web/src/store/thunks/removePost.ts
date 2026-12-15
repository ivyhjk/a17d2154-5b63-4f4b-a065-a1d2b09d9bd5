import { type Post, postSchema } from '@app/core/schemas/postSchema';

import apiClient from '../../api/apiClient.js';
import createAppAsyncThunk from './utils/createAppAsyncThunk.js';

const removePost = createAppAsyncThunk<Post, number>(
  'posts/remove',
  // oxlint-disable-next-line typescript/promise-function-async
  (id) => apiClient.delete<Post>(`/posts/${id}`, postSchema),
);

export default removePost;
