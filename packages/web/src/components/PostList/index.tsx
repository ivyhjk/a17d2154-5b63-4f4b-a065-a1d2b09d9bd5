import type { FC } from 'react';

import useAppSelector from '../../hooks/useAppSelector.js';
import PostRow from '../PostRow.js';
import EmptyState from './components/EmptyState.js';
import usePostListStatus from './hooks/usePostListStatus.js';
import selectFilteredPosts from './selectors/selectFilteredPosts.js';

const PostList: FC = () => {
  const posts = useAppSelector(selectFilteredPosts);
  const status = usePostListStatus();

  return (
    <section className='flex flex-col gap-2'>
      <div role='status'>
        {status.message !== null && <p className='text-sm'>{status.message}</p>}
        {status.hasNoPosts && (
          <EmptyState
            description='Escribe un nombre y una descripción en el formulario de abajo.'
            icon={
              <>
                <rect
                  height={18}
                  rx={2}
                  width={14}
                  x={5}
                  y={3}
                />
                <path d='M9 8h6M9 12h6M9 16h3' />
              </>
            }
            title='Crea tu primer post'
          />
        )}
        {status.hasNoResults && (
          <EmptyState
            action={
              <button
                className='btn btn-outline btn-sm mt-2'
                onClick={() => {
                  status.clearFilter();
                }}
                type='button'
              >
                Quitar filtro
              </button>
            }
            description='Prueba con otro nombre o descripción.'
            icon={
              <>
                <circle
                  cx={11}
                  cy={11}
                  r={6}
                />
                <path d='M20 20l-4.5-4.5' />
              </>
            }
            title='Ningún post coincide con la búsqueda.'
          />
        )}
      </div>
      {status.hasFailed && (
        <p
          className='text-sm text-error'
          role='alert'
        >
          No se pudieron cargar los posts. Recarga la página.
        </p>
      )}
      {posts.length > 0 && (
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
              {posts.map((post) => (
                <PostRow
                  key={post.id}
                  post={post}
                />
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
};

export default PostList;
