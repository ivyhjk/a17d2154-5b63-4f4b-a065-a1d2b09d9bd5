import {
  type CreatePostInput,
  createPostInputSchema,
} from '@app/core/schemas/createPostInputSchema';
import { type SubmitEvent, useState } from 'react';
import { z } from 'zod';

import useAppDispatch from '../../../hooks/useAppDispatch.js';
import addPost from '../../../store/thunks/addPost.js';

type SubmitStatus = 'idle' | 'submitting' | 'failed';

type InvalidFields = Record<keyof CreatePostInput, boolean>;

const EMPTY_VALUES: CreatePostInput = { description: '', name: '' };

const NO_INVALID_FIELDS: InvalidFields = { description: false, name: false };

interface CreatePostFormState {
  hasFailed: boolean;
  invalidFields: InvalidFields;
  isSubmitting: boolean;
  values: CreatePostInput;
  changeDescription(description: string): void;
  changeName(name: string): void;
  submit(event: SubmitEvent<HTMLFormElement>): void;
}

export default function useCreatePostForm(): CreatePostFormState {
  const dispatch = useAppDispatch();
  const [values, setValues] = useState<CreatePostInput>(EMPTY_VALUES);
  const [invalidFields, setInvalidFields] =
    useState<InvalidFields>(NO_INVALID_FIELDS);
  const [status, setStatus] = useState<SubmitStatus>('idle');

  function changeName(name: string): void {
    setValues((current) => ({ ...current, name }));
    setInvalidFields((current) => ({ ...current, name: false }));
  }

  function changeDescription(description: string): void {
    setValues((current) => ({ ...current, description }));
    setInvalidFields((current) => ({ ...current, description: false }));
  }

  function send(input: CreatePostInput): void {
    setStatus('submitting');

    dispatch(addPost(input))
      .unwrap()
      .then(
        () => {
          setValues(EMPTY_VALUES);
          setStatus('idle');
        },
        () => {
          setStatus('failed');
        },
      );
  }

  function submit(event: SubmitEvent<HTMLFormElement>): void {
    event.preventDefault();

    const result = createPostInputSchema.safeParse(values);

    if (result.success) {
      send(result.data);
    } else {
      const { fieldErrors } = z.flattenError(result.error);

      setInvalidFields({
        description: fieldErrors.description !== undefined,
        name: fieldErrors.name !== undefined,
      });
    }
  }

  return {
    changeDescription,
    changeName,
    hasFailed: status === 'failed',
    invalidFields,
    isSubmitting: status === 'submitting',
    submit,
    values,
  };
}
