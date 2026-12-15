import type { FC } from 'react';

import useCreatePostForm from './hooks/useCreatePostForm.js';

const CreatePostForm: FC = () => {
  const form = useCreatePostForm();

  return (
    <form
      aria-label='Crear post'
      className='flex flex-wrap items-center justify-between gap-4'
      onSubmit={(event) => {
        form.submit(event);
      }}
    >
      <input
        aria-label='Nombre'
        className='input'
        onChange={(event) => {
          form.changeName(event.target.value);
        }}
        placeholder='Nombre'
        type='text'
        value={form.values.name}
      />
      <input
        aria-label='Descripción'
        className='input flex-1'
        onChange={(event) => {
          form.changeDescription(event.target.value);
        }}
        placeholder='Descripción'
        type='text'
        value={form.values.description}
      />
      <button
        className='btn btn-primary'
        disabled={!form.canSubmit}
        type='submit'
      >
        Crear
      </button>
      {form.hasFailed && (
        <p
          className='w-full text-error'
          role='alert'
        >
          No se pudo crear el post.
        </p>
      )}
    </form>
  );
};

export default CreatePostForm;
