import { type FC, useEffect } from 'react';

import CreatePostForm from './components/CreatePostForm/index.js';
import PostFilter from './components/PostFilter/index.js';
import PostList from './components/PostList/index.js';
import useAppDispatch from './hooks/useAppDispatch.js';
import loadPosts from './store/thunks/loadPosts.js';

const App: FC = () => {
  const dispatch = useAppDispatch();

  useEffect(() => {
    // The thunk promise never rejects: a failed load is stored in the posts slice.
    dispatch(loadPosts()).catch(() => null);
  }, [dispatch]);

  return (
    <main className='mx-auto flex max-w-4xl flex-col gap-8 p-6'>
      <PostFilter />
      <PostList />
      <CreatePostForm />
    </main>
  );
};

export default App;
