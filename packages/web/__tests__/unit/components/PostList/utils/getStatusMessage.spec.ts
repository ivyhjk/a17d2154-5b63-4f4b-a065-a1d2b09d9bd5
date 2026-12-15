import { describe, expect, it } from 'vitest';

import getStatusMessage from '../../../../../src/components/PostList/utils/getStatusMessage.js';

describe('status message', () => {
  it('shows that the posts are loading', () => {
    expect(
      getStatusMessage({
        filteredCount: 0,
        isFilterActive: false,
        loadStatus: 'loading',
        totalCount: 0,
      }),
    ).toBe('Cargando posts');
  });

  it.each(['idle', 'failed'] as const)('shows nothing for %s', (status) => {
    expect(
      getStatusMessage({
        filteredCount: 0,
        isFilterActive: false,
        loadStatus: status,
        totalCount: 0,
      }),
    ).toBeNull();
  });

  it('shows nothing when there is no active filter', () => {
    expect(
      getStatusMessage({
        filteredCount: 3,
        isFilterActive: false,
        loadStatus: 'succeeded',
        totalCount: 3,
      }),
    ).toBeNull();
  });

  it('shows nothing when no post matches the active filter', () => {
    expect(
      getStatusMessage({
        filteredCount: 0,
        isFilterActive: true,
        loadStatus: 'succeeded',
        totalCount: 3,
      }),
    ).toBeNull();
  });

  it('shows how many posts match the active filter', () => {
    expect(
      getStatusMessage({
        filteredCount: 2,
        isFilterActive: true,
        loadStatus: 'succeeded',
        totalCount: 3,
      }),
    ).toBe('2 de 3 posts');
  });
});
