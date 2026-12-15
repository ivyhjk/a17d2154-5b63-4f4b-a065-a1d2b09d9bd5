import type { LoadStatus } from '../../../store/slices/postsSlice.js';

export default function getLoadStatusMessage(
  loadStatus: LoadStatus,
  postCount: number,
): string | null {
  if (loadStatus === 'loading') {
    return 'Cargando posts';
  }

  if (loadStatus === 'failed') {
    return 'No se pudieron cargar los posts.';
  }

  if (loadStatus === 'succeeded' && postCount === 0) {
    return 'No hay posts para mostrar.';
  }

  return null;
}
