import { Router as createRouter } from 'express';

import createPost from '../handlers/createPost.js';
import deletePost from '../handlers/deletePost.js';
import listPosts from '../handlers/listPosts.js';
import methodNotAllowed from '../middlewares/methodNotAllowed.js';

const postsRouter = createRouter();

postsRouter
  .route('/')
  .get(listPosts)
  .post(createPost)
  .all(methodNotAllowed(['GET', 'HEAD', 'POST']));

postsRouter
  .route('/:id')
  .delete(deletePost)
  .all(methodNotAllowed(['DELETE']));

export default postsRouter;
