import { type FC, type SubmitEvent, useState } from 'react';

import useAppDispatch from '../hooks/useAppDispatch.js';
import postsSlice from '../store/slices/postsSlice.js';

const PostFilter: FC = () => {
  const dispatch = useAppDispatch();
  const [searchTermInput, setSearchTermInput] = useState<string>('');

  function handleSubmit(event: SubmitEvent<HTMLFormElement>): void {
    event.preventDefault();

    dispatch(postsSlice.actions.setSearchTerm(searchTermInput));
  }

  return (
    <form
      className='flex items-center justify-between gap-4'
      onSubmit={handleSubmit}
      role='search'
    >
      <input
        aria-label='Buscar por nombre o descripción'
        className='input'
        onChange={(event) => {
          setSearchTermInput(event.target.value);
        }}
        placeholder='Buscar por nombre o descripción'
        type='text'
        value={searchTermInput}
      />
      <button
        className='btn btn-primary'
        type='submit'
      >
        Buscar
      </button>
    </form>
  );
};

export default PostFilter;
