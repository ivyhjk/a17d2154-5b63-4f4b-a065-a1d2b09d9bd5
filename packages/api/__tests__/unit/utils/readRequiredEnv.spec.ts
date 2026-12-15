import { describe, expect, it, vi } from 'vitest';

import readRequiredEnv from '../../../src/utils/readRequiredEnv.js';

describe('required environment variable reading', () => {
  it('returns the value of the variable', () => {
    vi.stubEnv('BACKEND_PORT', '3000');

    expect(readRequiredEnv('BACKEND_PORT')).toBe('3000');
  });

  it.each([undefined, ''])('throws when the value is %j', (value) => {
    vi.stubEnv('BACKEND_PORT', value);

    expect(() => readRequiredEnv('BACKEND_PORT')).toThrow(
      'BACKEND_PORT environment variable is required',
    );
  });
});
