import useAppDispatch from '../../../hooks/useAppDispatch.js';
import useAppSelector from '../../../hooks/useAppSelector.js';
import selectHasNoPosts from '../../../store/selectors/selectHasNoPosts.js';
import postsSlice from '../../../store/slices/postsSlice.js';
import selectFilteredPosts from '../selectors/selectFilteredPosts.js';
import getStatusMessage from '../utils/getStatusMessage.js';
import normalizeSearchTerm from '../utils/normalizeSearchTerm.js';

interface PostListStatus {
  hasFailed: boolean;
  hasNoPosts: boolean;
  hasNoResults: boolean;
  message: string | null;
  clearFilter(): void;
}

export default function usePostListStatus(): PostListStatus {
  const dispatch = useAppDispatch();
  const loadStatus = useAppSelector((state) => state.posts.loadStatus);
  const totalCount = useAppSelector((state) => state.posts.items.length);
  const filteredCount = useAppSelector(
    (state) => selectFilteredPosts(state).length,
  );
  const isFilterActive = useAppSelector(
    (state) => normalizeSearchTerm(state.posts.searchTerm) !== '',
  );
  const hasNoPosts = useAppSelector(selectHasNoPosts);

  function clearFilter(): void {
    dispatch(postsSlice.actions.setSearchTerm(''));
  }

  return {
    clearFilter,
    hasFailed: loadStatus === 'failed',
    hasNoPosts,
    hasNoResults:
      loadStatus === 'succeeded' && totalCount > 0 && filteredCount === 0,
    message: getStatusMessage({
      filteredCount,
      isFilterActive,
      loadStatus,
      totalCount,
    }),
  };
}
