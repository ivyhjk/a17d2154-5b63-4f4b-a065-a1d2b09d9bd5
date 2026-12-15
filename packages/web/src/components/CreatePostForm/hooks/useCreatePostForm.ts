import type { CreatePostInput } from '@app/core/schemas/createPostInputSchema';
import { type SubmitEvent, useState } from 'react';

import useAppDispatch from '../../../hooks/useAppDispatch.js';
import addPost from '../../../store/thunks/addPost.js';

type SubmitStatus = 'idle' | 'submitting' | 'failed';

const EMPTY_VALUES: CreatePostInput = { description: '', name: '' };

interface CreatePostFormState {
  canSubmit: boolean;
  hasFailed: boolean;
  values: CreatePostInput;
  changeDescription(description: string): void;
  changeName(name: string): void;
  submit(event: SubmitEvent<HTMLFormElement>): void;
}

export default function useCreatePostForm(): CreatePostFormState {
  const dispatch = useAppDispatch();
  const [values, setValues] = useState<CreatePostInput>(EMPTY_VALUES);
  const [status, setStatus] = useState<SubmitStatus>('idle');

  const input = {
    description: values.description.trim(),
    name: values.name.trim(),
  };

  const canSubmit =
    input.name !== '' && input.description !== '' && status !== 'submitting';

  function changeName(name: string): void {
    setValues((current) => ({ ...current, name }));
  }

  function changeDescription(description: string): void {
    setValues((current) => ({ ...current, description }));
  }

  function submit(event: SubmitEvent<HTMLFormElement>): void {
    event.preventDefault();

    if (!canSubmit) {
      return;
    }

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

  return {
    canSubmit,
    changeDescription,
    changeName,
    hasFailed: status === 'failed',
    submit,
    values,
  };
}
