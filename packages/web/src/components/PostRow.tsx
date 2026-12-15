import type { Post } from '@app/core/schemas/postSchema';
import { type FC, useState } from 'react';

import useAppDispatch from '../hooks/useAppDispatch.js';
import removePost from '../store/thunks/removePost.js';

type DeleteStatus = 'idle' | 'deleting' | 'failed';

interface PostRowProps {
  post: Post;
}

const PostRow: FC<PostRowProps> = ({ post }) => {
  const dispatch = useAppDispatch();
  const [deleteStatus, setDeleteStatus] = useState<DeleteStatus>('idle');

  function handleDelete(): void {
    setDeleteStatus('deleting');

    dispatch(removePost(post.id))
      .unwrap()
      .catch(() => {
        setDeleteStatus('failed');
      });
  }

  return (
    <tr>
      <td>{post.name}</td>
      <td>{post.description}</td>
      <td>
        <button
          aria-label={`Eliminar ${post.name}`}
          className='btn btn-error btn-outline btn-sm'
          disabled={deleteStatus === 'deleting'}
          onClick={handleDelete}
          type='button'
        >
          Eliminar
        </button>
        {deleteStatus === 'failed' && (
          <p
            className='text-error'
            role='alert'
          >
            No se pudo eliminar el post.
          </p>
        )}
      </td>
    </tr>
  );
};

export default PostRow;
