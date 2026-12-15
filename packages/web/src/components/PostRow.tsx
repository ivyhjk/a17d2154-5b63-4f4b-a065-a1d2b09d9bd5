import type { Post } from '@app/core/schemas/postSchema';
import { type FC, useId, useState } from 'react';

import useAppDispatch from '../hooks/useAppDispatch.js';
import removePost from '../store/thunks/removePost.js';
import PendingButton from './PendingButton.js';

type DeleteStatus = 'idle' | 'deleting' | 'failed';

interface PostRowProps {
  post: Post;
}

const PostRow: FC<PostRowProps> = ({ post }) => {
  const dispatch = useAppDispatch();
  const titleId = useId();
  const [deleteStatus, setDeleteStatus] = useState<DeleteStatus>('idle');
  const [isConfirming, setIsConfirming] = useState<boolean>(false);

  function handleConfirm(): void {
    setIsConfirming(false);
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
        <PendingButton
          aria-label={`Eliminar ${post.name}`}
          className='btn btn-error btn-outline btn-sm'
          isPending={deleteStatus === 'deleting'}
          onClick={() => {
            setIsConfirming(true);
          }}
          type='button'
        >
          Eliminar
        </PendingButton>
        {deleteStatus === 'failed' && (
          <p
            className='text-error'
            role='alert'
          >
            No se pudo eliminar el post. Inténtalo de nuevo.
          </p>
        )}
        {isConfirming && (
          <dialog
            aria-labelledby={titleId}
            className='modal'
            onClose={() => {
              setIsConfirming(false);
            }}
            ref={(dialog) => {
              if (dialog?.open === false) {
                dialog.showModal();
              }
            }}
          >
            <div className='modal-box'>
              <h2
                className='text-lg font-bold'
                id={titleId}
              >
                {`¿Eliminar "${post.name}"?`}
              </h2>
              <div className='modal-action'>
                <button
                  className='btn'
                  onClick={() => {
                    setIsConfirming(false);
                  }}
                  type='button'
                >
                  Cancelar
                </button>
                <button
                  className='btn btn-error'
                  onClick={handleConfirm}
                  type='button'
                >
                  Eliminar
                </button>
              </div>
            </div>
          </dialog>
        )}
      </td>
    </tr>
  );
};

export default PostRow;
