import { useState } from 'react';

import useAppSelector from '../../../hooks/useAppSelector.js';
import selectHasNoPosts from '../../../store/selectors/selectHasNoPosts.js';

interface CreateSectionExpansion {
  isExpanded: boolean;
  toggle(): void;
}

export default function useCreateSectionExpansion(): CreateSectionExpansion {
  const hasNoPosts = useAppSelector(selectHasNoPosts);
  const [isExpanded, setIsExpanded] = useState<boolean>(hasNoPosts);
  const [hadNoPosts, setHadNoPosts] = useState<boolean>(hasNoPosts);

  // Without posts, creating one is the only next step, so the section opens.
  // It never closes by itself, so several posts can be created in a row.
  if (hasNoPosts !== hadNoPosts) {
    setHadNoPosts(hasNoPosts);

    if (hasNoPosts) {
      setIsExpanded(true);
    }
  }

  function toggle(): void {
    setIsExpanded((current) => !current);
  }

  return { isExpanded, toggle };
}
