import type { LoadStatus } from '../../../store/slices/postsSlice.js';

interface StatusMessageInput {
  filteredCount: number;
  isFilterActive: boolean;
  loadStatus: LoadStatus;
  totalCount: number;
}

export default function getStatusMessage(
  input: StatusMessageInput,
): string | null {
  if (input.loadStatus === 'loading') {
    return 'Cargando posts';
  }

  if (
    input.loadStatus !== 'succeeded' ||
    !input.isFilterActive ||
    input.filteredCount === 0
  ) {
    return null;
  }

  return `${input.filteredCount} de ${input.totalCount} posts`;
}
