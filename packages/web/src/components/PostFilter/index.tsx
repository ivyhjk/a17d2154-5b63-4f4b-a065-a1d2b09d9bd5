import { X } from 'lucide-react';
import { type FC, useId } from 'react';

import usePostFilterForm from './hooks/usePostFilterForm.js';

const PostFilter: FC = () => {
  const form = usePostFilterForm();
  const inputId = useId();

  return (
    <form
      className='flex items-end justify-between gap-4'
      onSubmit={(event) => {
        form.submit(event);
      }}
      role='search'
    >
      <fieldset className='fieldset max-w-60 min-w-0 flex-1'>
        <label
          className='label'
          htmlFor={inputId}
        >
          Buscar por nombre o descripción
        </label>
        <div className='input w-full'>
          <input
            className='min-w-0'
            id={inputId}
            onChange={(event) => {
              form.changeSearchTermInput(event.target.value);
            }}
            onKeyDown={(event) => {
              if (event.key === 'Escape') {
                form.clear();
              }
            }}
            ref={form.inputRef}
            type='text'
            value={form.searchTermInput}
          />
          {form.searchTermInput !== '' && (
            <button
              aria-label='Limpiar búsqueda'
              className='btn btn-circle btn-ghost btn-xs'
              onClick={() => {
                form.clear();
              }}
              type='button'
            >
              <X
                aria-hidden
                className='size-4'
              />
            </button>
          )}
        </div>
      </fieldset>
      <button
        className='btn btn-primary mb-1'
        type='submit'
      >
        Buscar
      </button>
    </form>
  );
};

export default PostFilter;
