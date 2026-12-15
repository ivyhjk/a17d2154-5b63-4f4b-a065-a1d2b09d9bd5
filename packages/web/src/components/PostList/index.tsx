import type { FC } from 'react';

import useAppSelector from '../../hooks/useAppSelector.js';
import PostRow from '../PostRow.js';
import selectFilteredPosts from './selectors/selectFilteredPosts.js';
import getLoadStatusMessage from './utils/getLoadStatusMessage.js';

const COLUMN_COUNT = 3;

const PostList: FC = () => {
  const posts = useAppSelector(selectFilteredPosts);
  const loadStatus = useAppSelector((state) => state.posts.loadStatus);
  const statusMessage = getLoadStatusMessage(loadStatus, posts.length);

  return (
    <div className='overflow-x-auto rounded-box border border-base-300'>
      <table className='table table-zebra'>
        <thead>
          <tr>
            <th>Nombre</th>
            <th>Descripción</th>
            <th>Acción</th>
          </tr>
        </thead>
        <tbody>
          {statusMessage !== null && (
            <tr>
              <td colSpan={COLUMN_COUNT}>{statusMessage}</td>
            </tr>
          )}
          {posts.map((post) => (
            <PostRow
              key={post.id}
              post={post}
            />
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default PostList;
