import { type RefObject, type SubmitEvent, useRef } from 'react';

import useAppDispatch from '../../../hooks/useAppDispatch.js';
import useAppSelector from '../../../hooks/useAppSelector.js';
import postsSlice from '../../../store/slices/postsSlice.js';
import useSearchTermInput from './useSearchTermInput.js';

interface PostFilterFormState {
  inputRef: RefObject<HTMLInputElement | null>;
  searchTermInput: string;
  changeSearchTermInput(value: string): void;
  clear(): void;
  submit(event: SubmitEvent<HTMLFormElement>): void;
}

export default function usePostFilterForm(): PostFilterFormState {
  const dispatch = useAppDispatch();
  const inputRef = useRef<HTMLInputElement>(null);
  const searchTerm = useAppSelector((state) => state.posts.searchTerm);
  const [searchTermInput, setSearchTermInput] = useSearchTermInput(searchTerm);

  function clear(): void {
    setSearchTermInput('');
    dispatch(postsSlice.actions.setSearchTerm(''));
    inputRef.current?.focus();
  }

  function submit(event: SubmitEvent<HTMLFormElement>): void {
    event.preventDefault();

    dispatch(postsSlice.actions.setSearchTerm(searchTermInput));
  }

  return {
    changeSearchTermInput: setSearchTermInput,
    clear,
    inputRef,
    searchTermInput,
    submit,
  };
}
