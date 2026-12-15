import { type Dispatch, type SetStateAction, useState } from 'react';

export default function useSearchTermInput(
  searchTerm: string,
): [string, Dispatch<SetStateAction<string>>] {
  const [searchTermInput, setSearchTermInput] = useState<string>(searchTerm);
  const [appliedSearchTerm, setAppliedSearchTerm] =
    useState<string>(searchTerm);

  // Keeps the input in sync when the filter is cleared from outside this form.
  if (searchTerm !== appliedSearchTerm) {
    setAppliedSearchTerm(searchTerm);
    setSearchTermInput(searchTerm);
  }

  return [searchTermInput, setSearchTermInput];
}
