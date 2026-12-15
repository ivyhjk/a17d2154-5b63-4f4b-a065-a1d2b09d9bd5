import { type FC, useId } from 'react';

import PendingButton from '../PendingButton.js';
import useCreatePostForm from './hooks/useCreatePostForm.js';

const CreatePostForm: FC = () => {
  const form = useCreatePostForm();
  const id = useId();

  return (
    <form
      aria-label='Crear post'
      className='sticky bottom-0 flex flex-wrap items-start gap-4 border-t border-base-300 bg-base-100 py-4'
      onSubmit={(event) => {
        form.submit(event);
      }}
    >
      <fieldset className='fieldset'>
        <label
          className='label'
          htmlFor={`${id}-name`}
        >
          Nombre
        </label>
        <input
          aria-describedby={`${id}-name-error`}
          aria-invalid={form.invalidFields.name}
          className='input aria-[invalid=true]:input-error'
          id={`${id}-name`}
          onChange={(event) => {
            form.changeName(event.target.value);
          }}
          type='text'
          value={form.values.name}
        />
        <p
          className='text-error'
          id={`${id}-name-error`}
        >
          {form.invalidFields.name && 'Ingresa un nombre.'}
        </p>
      </fieldset>
      <fieldset className='fieldset flex-1'>
        <label
          className='label'
          htmlFor={`${id}-description`}
        >
          Descripción
        </label>
        <div className='flex gap-4'>
          <input
            aria-describedby={`${id}-description-error`}
            aria-invalid={form.invalidFields.description}
            className='input flex-1 aria-[invalid=true]:input-error'
            id={`${id}-description`}
            onChange={(event) => {
              form.changeDescription(event.target.value);
            }}
            type='text'
            value={form.values.description}
          />
          <PendingButton
            className='btn btn-primary'
            isPending={form.isSubmitting}
            type='submit'
          >
            Crear
          </PendingButton>
        </div>
        <p
          className='text-error'
          id={`${id}-description-error`}
        >
          {form.invalidFields.description && 'Ingresa una descripción.'}
        </p>
      </fieldset>
      {form.hasFailed && (
        <p
          className='w-full text-error'
          role='alert'
        >
          No se pudo crear el post. Inténtalo de nuevo.
        </p>
      )}
    </form>
  );
};

export default CreatePostForm;
