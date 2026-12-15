import type { RootState } from '../store.js';

export default function selectHasNoPosts(state: RootState): boolean {
  return (
    state.posts.loadStatus === 'succeeded' && state.posts.items.length === 0
  );
}
