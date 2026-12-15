import { describe, expect, it } from 'vitest';

import getLoadStatusMessage from '../../../../../src/components/PostList/utils/getLoadStatusMessage.js';

describe('load status message', () => {
  it.each([
    ['loading', 0, 'Cargando posts'],
    ['failed', 0, 'No se pudieron cargar los posts.'],
    ['succeeded', 0, 'No hay posts para mostrar.'],
  ] as const)(
    'shows a message for %s with %i posts',
    (status, count, message) => {
      expect(getLoadStatusMessage(status, count)).toBe(message);
    },
  );

  it.each([
    ['idle', 0],
    ['succeeded', 2],
  ] as const)('shows nothing for %s with %i posts', (status, count) => {
    expect(getLoadStatusMessage(status, count)).toBeNull();
  });
});
