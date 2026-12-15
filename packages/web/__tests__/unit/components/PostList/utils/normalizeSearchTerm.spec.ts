import { describe, expect, it } from 'vitest';

import normalizeSearchTerm from '../../../../../src/components/PostList/utils/normalizeSearchTerm.js';

describe('search term normalization', () => {
  it('removes surrounding spaces and lowercases the term', () => {
    expect(normalizeSearchTerm('  Example POST 1 ')).toBe('example post 1');
  });

  it('turns a term with only spaces into an empty string', () => {
    expect(normalizeSearchTerm('   ')).toBe('');
  });
});
